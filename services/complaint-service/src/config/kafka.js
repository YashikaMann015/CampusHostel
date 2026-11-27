
const { Kafka } = require("kafkajs");

const kafka = new Kafka({
    clientId: "campushostel-complaint-service",
    brokers: [process.env.KAFKA_BROKER || "localhost:9092"],

    ssl: process.env.KAFKA_SECURITY_PROTOCOL === "SASL_SSL",

    sasl: process.env.KAFKA_USERNAME && process.env.KAFKA_PASSWORD
        ? {
            mechanism: "plain",
            username: process.env.KAFKA_USERNAME,
            password: process.env.KAFKA_PASSWORD
        }
        : undefined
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
