"""Short, authored examples for the Meaning Laboratory."""
CASES = [
    {
        "id": "space",
        "title": "Finding a paraphrase",
        "query": "The telescope captured a picture of the moon.",
        "candidates": [
            {"title": "An observatory records a lunar image", "text": "A lunar image was recorded through the observatory instrument.", "reading": "Describes the same observation with different words."},
            {"title": "Museum visitors notice a telescope", "text": "The telescope captured the attention of the museum visitors.", "reading": "Shares several words while describing a different event."},
            {"title": "A robotics lesson", "text": "Children programmed a robot arm.", "reading": "Describes a different activity."},
        ],
    },
    {
        "id": "dog",
        "title": "Checking a denial",
        "query": "The dog chased the ball.",
        "candidates": [
            {"title": "A puppy runs after its toy", "text": "A puppy ran after its toy.", "reading": "Describes the chase with different words."},
            {"title": "The same words with a denial", "text": "The dog did not chase the ball.", "reading": "Disagrees about whether the chase happened."},
            {"title": "A rover scans a crater", "text": "A rover scanned the crater.", "reading": "Describes a different event."},
        ],
    },
    {
        "id": "robot",
        "title": "Comparing an instruction",
        "query": "Stop the robot arm before calibration.",
        "candidates": [
            {"title": "Pause before calibration", "text": "Pause the robotic arm before you calibrate it.", "reading": "Keeps the order of operations in the query."},
            {"title": "Calibrate before stopping", "text": "Calibrate the robot arm before stopping it.", "reading": "Reverses the order of the operations."},
            {"title": "A telescope adjusts", "text": "Adjust the telescope before taking a picture.", "reading": "Uses a similar sentence pattern for a different task."},
        ],
    },
]
