// Pollutant-Specific AQI System - Test Scenarios
// Run this in the browser console to test different pollutant scenarios

console.log("🧪 POLLUTANT SCENARIO TESTING\n" + "=".repeat(50));

// Test Scenario 1: PM2.5-Dominant Pollution (Delhi Winter)
console.log("\n📍 SCENARIO 1: PM2.5-Dominant Pollution");
const mockPollutants1 = {
    europeanAQI: 185,
    pm25: 165.0,
    pm10: 210.0,
    no2: 65.0,
    o3: 45.0,
    so2: 20.0,
    co: 850.0
};
const healthData1 = ComfortIndex.calculateHealthWeightedAQI(mockPollutants1);
console.log(`  PM2.5: ${mockPollutants1.pm25} μg/m³`);
console.log(`  Dominant Pollutant: ${healthData1.dominantPollutant}`);
console.log(`  Health-Weighted Score: ${healthData1.score}/100`);
console.log(`  Pollutant Scores:`, healthData1.pollutantScores);
const share1 = ComfortIndex.getAQIShare(mockPollutants1.europeanAQI, 5, 0);
console.log(` AQI Share: ${share1 ? (share1 * 100).toFixed(0) + '%' : 'Normal'}`);
console.log(`  ✅ Expected: PM2.5 dominant, ~90% share (very bad PM2.5)`);

// Test Scenario 2: PM10-Only Elevation (Dust Storm)
console.log("\n📍 SCENARIO 2: PM10-Only Elevation");
const mockPollutants2 = {
    europeanAQI: 55,
    pm25: 15.0,
    pm10: 120.0,
    no2: 25.0,
    o3: 50.0,
    so2: 15.0,
    co: 400.0
};
const healthData2 = ComfortIndex.calculateHealthWeightedAQI(mockPollutants2);
console.log(`  PM10: ${mockPollutants2.pm10} μg/m³`);
console.log(`  Dominant Pollutant: ${healthData2.dominantPollutant}`);
console.log(`  Health-Weighted Score: ${healthData2.score}/100`);
const share2 = ComfortIndex.getAQIShare(mockPollutants2.europeanAQI, 12, 0);
console.log(`  AQI Share: ${share2 ? (share2 * 100).toFixed(0) + '%' : 'Normal'}`);
console.log(`  ✅ Expected: PM10 matters but normal mode (< 60 AQI)`);

// Test Scenario 3: Summer O3 Spike
console.log("\n📍 SCENARIO 3: Summer O₃ Spike");
const mockPollutants3 = {
    europeanAQI: 95,
    pm25: 18.0,
    pm10: 45.0,
    no2: 35.0,
    o3: 145.0,  // Very high ozone
    so2: 12.0,
    co: 350.0
};
const healthData3 = ComfortIndex.calculateHealthWeightedAQI(mockPollutants3);
console.log(`  O₃: ${mockPollutants3.o3} μg/m³`);
console.log(`  Dominant Pollutant: ${healthData3.dominantPollutant}`);
console.log(`  Health-Weighted Score: ${healthData3.score}/100`);
const share3 = ComfortIndex.getAQIShare(mockPollutants3.europeanAQI, 8, 0);
console.log(`  AQI Share: ${share3 ? (share3 * 100).toFixed(0) + '%' : 'Normal'}`);
console.log(`  ✅ Expected: O3 dominant, ~60% share (high ozone)`);

// Test Scenario 4: Multiple Pollutants Moderate
console.log("\n📍 SCENARIO 4: Multiple Moderate Pollutants");
const mockPollutants4 = {
    europeanAQI: 72,
    pm25: 28.0,
    pm10: 62.0,
    no2: 45.0,
    o3: 68.0,
    so2: 35.0,
    co: 1200.0
};
const healthData4 = ComfortIndex.calculateHealthWeightedAQI(mockPollutants4);
console.log(`  Multiple pollutants at moderate levels`);
console.log(`  Dominant Pollutant: ${healthData4.dominantPollutant}`);
console.log(`  Health-Weighted Score: ${healthData4.score}/100`);
console.log(`  Pollutant Scores:`, healthData4.pollutantScores);
const share4 = ComfortIndex.getAQIShare(mockPollutants4.europeanAQI, 15, 0.5);
console.log(`  AQI Share: ${share4 ? (share4 * 100).toFixed(0) + '%' : 'Normal'}`);
console.log(`  ✅ Expected: Most toxic pollutant wins, ~40% share`);

// Test Scenario 5: Clean Air (Fallback Test)
console.log("\n📍 SCENARIO 5: Clean Air (All Good)");
const mockPollutants5 = {
    europeanAQI: 25,
    pm25: 8.0,
    pm10: 20.0,
    no2: 15.0,
    o3: 45.0,
    so2: 5.0,
    co: 200.0
};
const healthData5 = ComfortIndex.calculateHealthWeightedAQI(mockPollutants5);
console.log(`  All pollutants in good range`);
console.log(`  Dominant Pollutant: ${healthData5.dominantPollutant}`);
console.log(`  Health-Weighted Score: ${healthData5.score}/100`);
const share5 = ComfortIndex.getAQIShare(mockPollutants5.europeanAQI, 10, 0);
console.log(`  AQI Share: ${share5 ? (share5 * 100).toFixed(0) + '%' : 'Normal'}`);
console.log(`  ✅ Expected: Normal mode (< 60 AQI), no dominance`);

console.log("\n" + "=".repeat(50));
console.log("✅ All scenario tests complete!");
console.log("Check above for expected vs actual results");
