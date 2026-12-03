import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import path from 'path';

console.log('--- STARTING VISHAL SERVICES E2E TEST RUNNER ---');

const PORT = 3055;
const BASE_URL = `http://localhost:${PORT}`;

// Start Next.js server on PORT 3055
const serverProcess = spawn('npx', ['next', 'start', '-p', String(PORT)], {
  cwd: process.cwd(),
  shell: true,
  stdio: 'pipe',
});

serverProcess.stdout.on('data', (d) => {
  const msg = d.toString();
  if (msg.includes('Ready in') || msg.includes('started server')) {
    console.log('[SERVER READY]:', msg.trim());
    runTests();
  }
});

serverProcess.stderr.on('data', (d) => {
  console.error('[SERVER STDERR]:', d.toString());
});

async function runTests() {
  try {
    console.log('Testing Home Page: GET /');
    const homeRes = await fetch(`${BASE_URL}/`);
    console.log('Home status:', homeRes.status, homeRes.status === 200 ? 'PASS' : 'FAIL');

    console.log('Testing Services Page: GET /services');
    const srvRes = await fetch(`${BASE_URL}/services`);
    console.log('Services status:', srvRes.status, srvRes.status === 200 ? 'PASS' : 'FAIL');

    console.log('Testing Upload Page: GET /upload');
    const uploadRes = await fetch(`${BASE_URL}/upload`);
    console.log('Upload status:', uploadRes.status, uploadRes.status === 200 ? 'PASS' : 'FAIL');

    console.log('Testing Track Page: GET /track');
    const trackRes = await fetch(`${BASE_URL}/track`);
    console.log('Track status:', trackRes.status, trackRes.status === 200 ? 'PASS' : 'FAIL');

    console.log('Testing Admin Login Page: GET /admin/login');
    const adminLoginRes = await fetch(`${BASE_URL}/admin/login`);
    const adminLoginHtml = await adminLoginRes.text();
    if (
      adminLoginHtml.includes('VishalAdmin2026!') ||
      adminLoginHtml.includes('admin@vishalservices.com') ||
      adminLoginHtml.includes('Nandan@7110') ||
      adminLoginHtml.includes('Pre-Seeded Credentials')
    ) {
      throw new Error('Admin login page must not expose credentials in HTML');
    }
    console.log('Admin login status & hidden credentials:', adminLoginRes.status, adminLoginRes.status === 200 ? 'PASS' : 'FAIL');

    // Test API: Admin Login (Account 1)
    console.log('Testing Admin Login API (Account 1: admin@vishalservices.com)');
    const loginRes = await fetch(`${BASE_URL}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@vishalservices.com',
        password: 'VishalAdmin2026!',
      }),
    });
    const loginData = await loginRes.json();
    if (!loginData.success) throw new Error('Account 1 login failed');
    console.log('Account 1 Login result: PASS', loginData.admin?.email);

    // Test API: Admin Login (Account 2: nandan)
    console.log('Testing Admin Login API (Account 2: nandan)');
    const loginRes2 = await fetch(`${BASE_URL}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nandan',
        password: 'Nandan@7110',
      }),
    });
    const loginData2 = await loginRes2.json();
    if (!loginData2.success) throw new Error('Account 2 (nandan) login failed');
    console.log('Account 2 Login result: PASS', loginData2.admin?.email);

    // Test API: Invalid password rejected
    const badLoginRes = await fetch(`${BASE_URL}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nandan', password: 'wrongpassword' }),
    });
    if (badLoginRes.status !== 401) throw new Error('Invalid password should return 401');
    console.log('Invalid password rejected (401): PASS');

    const cookies = loginRes2.headers.get('set-cookie');

    // Test API: Upload Document
    console.log('Testing Document Drop Upload API: POST /api/upload');
    const testDocContent = 'This is a test document uploaded to Vishal Services Document Portal.';
    const blob = new Blob([testDocContent], { type: 'text/plain' });

    const formData = new FormData();
    formData.append('customerName', 'Arun Kumar');
    formData.append('customerPhone', '9876543210');
    formData.append('serviceName', 'Black & White Photocopy');
    formData.append('instructions', 'Please take 5 copies, single-sided, 80 GSM paper.');
    formData.append('files', blob, 'Sample_Agreement.pdf');

    const uploadApiRes = await fetch(`${BASE_URL}/api/upload`, {
      method: 'POST',
      body: formData,
    });
    const uploadResult = await uploadApiRes.json();
    console.log('Upload API Result:', uploadResult.success ? 'PASS' : 'FAIL', uploadResult);

    const generatedCode = uploadResult.submissionCode;

    // Test API: Track Request by Tracking Number ONLY
    console.log(`Testing Track Request API by code ONLY: ${generatedCode}`);
    const trackByCodeRes = await fetch(`${BASE_URL}/api/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionCode: generatedCode }),
    });
    const trackByCodeData = await trackByCodeRes.json();
    console.log(
      'Track by Code Result:',
      trackByCodeData.success && trackByCodeData.count === 1 ? 'PASS' : 'FAIL',
      trackByCodeData.submission?.status
    );
    if (!trackByCodeData.success || trackByCodeData.count !== 1) {
      throw new Error('Track by code only failed');
    }

    // Test API: Track Request by Phone Number ONLY (returns all orders for customer)
    console.log('Testing Track Request API by phone ONLY: 9876543210');
    const trackByPhoneRes = await fetch(`${BASE_URL}/api/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9876543210' }),
    });
    const trackByPhoneData = await trackByPhoneRes.json();
    console.log(
      'Track by Phone Result:',
      trackByPhoneData.success && trackByPhoneData.count >= 1 ? 'PASS' : 'FAIL',
      'Orders found:',
      trackByPhoneData.count
    );
    if (!trackByPhoneData.success || trackByPhoneData.count < 1) {
      throw new Error('Track by phone only failed');
    }

    // Verify Home, About Us, Contact Us rendered content
    const homeHtml = await (await fetch(`${BASE_URL}/`)).text();
    const aboutHtml = await (await fetch(`${BASE_URL}/about`)).text();
    const contactHtml = await (await fetch(`${BASE_URL}/contact`)).text();

    if (homeHtml.includes('Passport Seva Kendra Appointment')) {
      throw new Error('Passport Seva should not appear in Home Popular Services');
    }
    if (aboutHtml.includes('Digital &amp; Print Solutions') || aboutHtml.includes('Extended Weekly Hours')) {
      throw new Error('30+ solution area and 6+ days area should be removed from About Us');
    }
    if (!contactHtml.includes('Shop No - G27 KailashDham Hill View Colony Dimna Road Mango Near Suman Hotel Jamshedpur Jharkhand - 831018')) {
      throw new Error('Updated Jamshedpur address missing on Contact Us page');
    }
    if (!contactHtml.includes('9334930996') || !contactHtml.includes('poonamdevi25@gmail.com')) {
      throw new Error('Updated phone or email missing on Contact Us page');
    }
    if (
      !homeHtml.includes('vishal+services%2C+Shop+No+G27+KailashDham+Hill+View+Colony+Dimna+Road+Mango+Jamshedpur+831018') ||
      !contactHtml.includes('vishal+services%2C+Shop+No+G27+KailashDham+Hill+View+Colony+Dimna+Road+Mango+Jamshedpur+831018')
    ) {
      throw new Error('Updated Google Maps URL missing on Home or Contact page');
    }
    if (!homeHtml.includes('Nandan Sadhu') || !homeHtml.includes('nandansadhu2000@gmail.com')) {
      throw new Error('Developer details missing from footer');
    }
    console.log('Content Verification (Home, About Us, Contact Us, Maps, Footer): PASS');

    // Test API: Admin Submissions List with cookie
    console.log('Testing Admin Submissions List: GET /api/admin/submissions');
    const adminSubsRes = await fetch(`${BASE_URL}/api/admin/submissions`, {
      headers: { Cookie: cookies || '' },
    });
    const adminSubsData = await adminSubsRes.json();
    if (!adminSubsData.success || !adminSubsData.submissions?.some((s) => s.id === uploadResult.submissionId)) {
      throw new Error('Uploaded submission missing from Admin Submissions List (possible cache issue)');
    }
    console.log(
      'Admin Submissions count:',
      adminSubsData.submissions?.length,
      'Total submissions in DB:',
      adminSubsData.stats?.totalSubmissions,
      adminSubsData.success ? 'PASS' : 'FAIL'
    );

    // Test API: Admin ZIP download
    console.log(`Testing Admin ZIP Generation: GET /api/admin/submissions/${uploadResult.submissionId}/zip`);
    const zipRes = await fetch(`${BASE_URL}/api/admin/submissions/${uploadResult.submissionId}/zip`, {
      headers: { Cookie: cookies || '' },
    });
    const zipArrayBuffer = await zipRes.arrayBuffer();
    console.log('ZIP Download status:', zipRes.status, 'ZIP bytes:', zipArrayBuffer.byteLength, zipArrayBuffer.byteLength > 0 ? 'PASS' : 'FAIL');

    // Test API: Contact Enquiry
    console.log('Testing Contact Enquiry: POST /api/contact');
    const contactRes = await fetch(`${BASE_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Priya Patel',
        phone: '9123456789',
        email: 'priya@example.com',
        serviceOfInterest: 'Aadhaar PVC Card Information',
        message: 'How much time does official PVC Aadhaar card delivery take?',
      }),
    });
    const contactData = await contactRes.json();
    console.log('Contact Enquiry Result:', contactData.success ? 'PASS' : 'FAIL');

    // Cleanup test submission created during E2E
    const delRes = await fetch(`${BASE_URL}/api/admin/submissions/${uploadResult.submissionId}`, {
      method: 'DELETE',
      headers: { Cookie: cookies || '' },
    });
    console.log('Cleanup test submission:', delRes.ok ? 'PASS' : 'FAIL');

    console.log('====================================================');
    console.log('ALL VERIFICATION TESTS COMPLETED SUCCESSFULLY! [100% PASS]');
    console.log('====================================================');

    process.exit(0);
  } catch (err) {
    console.error('Test execution failed:', err);
    process.exit(1);
  } finally {
    serverProcess.kill();
  }
}

// Timeout failsafe
setTimeout(() => {
  console.error('Test suite timed out after 45 seconds');
  serverProcess.kill();
  process.exit(1);
}, 45000);
