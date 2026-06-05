async function runTests() {
  console.log('--- STARTING BACKEND TESTS ---');
  
  // Test 1: Register a vehicle
  console.log('\nTest 1: Registering a new vehicle...');
  let vehicleId;
  try {
    const res = await fetch('http://localhost:5000/api/vehicles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        plateNumber: `XYZ-${Math.floor(Math.random() * 1000)}`,
        model: 'Tesla Model S',
        status: 'available'
      })
    });
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log('Response:', JSON.stringify(data, null, 2));
    if (data.success) {
      vehicleId = data.vehicle._id;
    }
  } catch (err) {
    console.error('Test 1 failed:', err.message);
  }

  if (!vehicleId) {
    console.error('No vehicle ID created, aborting subsequent tests.');
    return;
  }

  // Test 2: Submit inspection with validation errors (invalid type, invalid vehicleId format)
  console.log('\nTest 2: Submitting inspection with validation errors...');
  try {
    const res = await fetch('http://localhost:5000/api/inspections/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingId: 'BK-1234',
        vehicleId: 'invalid-id-format',
        type: 'invalid-type-value',
        images: []
      })
    });
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Test 2 failed:', err.message);
  }

  // Test 3: Submit inspection with unrecognized extra fields (strict body validation check)
  console.log('\nTest 3: Submitting inspection with extra fields (strict body check)...');
  try {
    const res = await fetch('http://localhost:5000/api/inspections/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingId: 'BK-1234',
        vehicleId: vehicleId,
        type: 'pickup',
        images: [
          { url: 'https://example.com/image1.jpg', angle: 'front' }
        ],
        extraFieldNotAllowed: 'hacky-data'
      })
    });
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Test 3 failed:', err.message);
  }

  // Test 4: Submit valid inspection (returns 202 Accepted)
  console.log('\nTest 4: Submitting valid inspection...');
  try {
    const res = await fetch('http://localhost:5000/api/inspections/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingId: 'BK-1234',
        vehicleId: vehicleId,
        type: 'pickup',
        images: [
          { url: 'https://example.com/image1.jpg', angle: 'front' },
          { url: 'https://example.com/image2.jpg', angle: 'back' }
        ]
      })
    });
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Test 4 failed:', err.message);
  }
}

runTests();
