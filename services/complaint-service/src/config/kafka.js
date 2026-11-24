const { Kafka } = require("kafkajs");

const kafka = new Kafka({
    clientId: "campushostel-complaint-service",
    brokers: [process.env.KAFKA_BROKER || "localhost:9092"]
});

const producer = kafka.producer();

const connectKafka = async () => {
    try {
        await producer.connect();
        console.log("Complaint Service Kafka Producer Connected Successfully");
    } catch (error) {
        console.error("Kafka Producer Connection Failed:", error.message);
        process.exit(1);
    }
};

module.exports = {
    producer,
    connectKafka
};