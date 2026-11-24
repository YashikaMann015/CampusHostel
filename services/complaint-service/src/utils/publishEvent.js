
const { producer } = require("../config/kafka");
const { randomUUID } = require("crypto");

const publishEvent = async (eventData) => {
    const event = {
        ...eventData,
        eventId: randomUUID(),
        occurredAt: new Date().toISOString()
    };

    await producer.send({
        topic: "complaint-events",
        messages: [
            {
                key: event.complaintId,
                value: JSON.stringify(event)
            }
        ]
    });

    console.log(
        `Kafka Event Published: ${event.eventType}`,
        event.eventId
    );

    return event;
};

module.exports = publishEvent;
