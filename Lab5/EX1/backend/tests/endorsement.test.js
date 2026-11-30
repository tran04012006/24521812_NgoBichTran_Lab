
const assert = require("node:assert/strict");

// ==========================================
// 1. CONFIGURATION
// ==========================================

const BASE_URL = "http://localhost:5000/api/v2/reels";
const CONCURRENT_REQUESTS = 100;

// ==========================================
// 2. CREATE TEST REEL
// ==========================================

async function createTestReel() {
    const response = await fetch(BASE_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title: "Atomic Endorsement Test",
            description: "Testing concurrent requests",
            videoUrl: "https://example.com/video.mp4"
        })
    });

    assert.equal(response.status, 201);

    const reel = await response.json();

    assert.ok(reel._id);
    assert.equal(reel.endorsements, 0);
    assert.equal(typeof reel.endorsements, "number");

    console.log("[PASS] Create test reel");
    console.log("[PASS] Default endorsements = 0");
    console.log("[PASS] Endorsements is a number");

    return reel;
}

// ==========================================
// 3. TEST SINGLE ENDORSEMENT
// ==========================================

async function testSingleEndorsement(reelId) {
    const response = await fetch(
        `${BASE_URL}/${reelId}/endorse`,
        {
            method: "PATCH"
        }
    );

    assert.equal(response.status, 200);

    const reel = await response.json();

    assert.equal(reel.endorsements, 1);

    console.log("[PASS] Single endorsement");
    console.log("Endorsements:", reel.endorsements);

    return reel.endorsements;
}

// ==========================================
// 4. TEST INVALID ID
// ==========================================

async function testInvalidId() {
    const response = await fetch(
        `${BASE_URL}/invalid-id/endorse`,
        {
            method: "PATCH"
        }
    );

    assert.equal(response.status, 400);

    console.log("[PASS] Invalid reel ID");
}

// ==========================================
// 5. TEST MISSING REEL
// ==========================================

async function testMissingReel() {
    const mongoose = require("mongoose");
    const missingId = new mongoose.Types.ObjectId();

    const response = await fetch(
        `${BASE_URL}/${missingId}/endorse`,
        {
            method: "PATCH"
        }
    );

    assert.equal(response.status, 404);

    console.log("[PASS] Reel not found");
}

// ==========================================
// 6. TEST CONCURRENT ENDORSEMENTS
// ==========================================

async function testConcurrentEndorsements(
    reelId,
    initialEndorsements
) {
    console.log("\n========== CONCURRENCY TEST ==========");

    console.log(
        "Initial endorsements:",
        initialEndorsements
    );

    console.log(
        "Concurrent requests:",
        CONCURRENT_REQUESTS
    );

    const startTime = Date.now();

    // Create 100 concurrent HTTP requests.

    const requests = Array.from(
        { length: CONCURRENT_REQUESTS },
        async () => {
            const response = await fetch(
                `${BASE_URL}/${reelId}/endorse`,
                {
                    method: "PATCH"
                }
            );

            const data = await response.json();

            return {
                status: response.status,
                endorsements: data.endorsements
            };
        }
    );

    // Wait until all requests have completed.

    const results = await Promise.allSettled(requests);

    const successfulRequests = results.filter(
        result =>
            result.status === "fulfilled" &&
            result.value.status === 200
    ).length;

    const failedRequests =
        CONCURRENT_REQUESTS - successfulRequests;

    assert.equal(
        failedRequests,
        0,
        "Some endorsement requests failed"
    );

    // Retrieve the final value from MongoDB through the API.

    const response = await fetch(
        `${BASE_URL}/${reelId}`
    );

    assert.equal(response.status, 200);

    const updatedReel = await response.json();

    const expectedEndorsements =
        initialEndorsements + CONCURRENT_REQUESTS;

    const actualEndorsements =
        updatedReel.endorsements;

    const lostUpdates =
        expectedEndorsements - actualEndorsements;

    const executionTime = Date.now() - startTime;

    console.log("\n========== TEST RESULT ==========");

    console.table({
        initialEndorsements,
        concurrentRequests: CONCURRENT_REQUESTS,
        successfulRequests,
        failedRequests,
        expectedEndorsements,
        actualEndorsements,
        lostUpdates,
        executionTimeMs: executionTime
    });

    assert.equal(
        actualEndorsements,
        expectedEndorsements,
        "Incorrect final endorsement count"
    );

    console.log(
        "[PASS] Atomic concurrency test"
    );
}

// ==========================================
// 7. DELETE TEST DATA
// ==========================================

async function deleteTestReel(reelId) {
    const response = await fetch(
        `${BASE_URL}/${reelId}`,
        {
            method: "DELETE"
        }
    );

    assert.equal(response.status, 200);

    console.log("[PASS] Test data removed");
}

// ==========================================
// 8. RUN ALL TESTS
// ==========================================

async function runTests() {
    let reelId;

    try {
        console.log("========== START TESTING ==========\n");

        const reel = await createTestReel();

        reelId = reel._id;

        const initialEndorsements =
            await testSingleEndorsement(reelId);

        await testInvalidId();

        await testMissingReel();

        await testConcurrentEndorsements(
            reelId,
            initialEndorsements
        );

        console.log("\nALL API TESTS PASSED");

    } catch (error) {
        console.error("\n[FAIL]", error.message);

        process.exitCode = 1;

    } finally {
        if (reelId) {
            try {
                await deleteTestReel(reelId);
            } catch (error) {
                console.error(
                    "[FAIL] Cleanup:",
                    error.message
                );

                process.exitCode = 1;
            }
        }
    }
}

runTests();
