
const { Kafka, Partitioners } = require("kafkajs");

const kafka = new Kafka({
    clientId: process.env.KAFKA_CLIENT_ID,

    brokers: [process.env.KAFKA_BROKER],

    ssl: process.env.KAFKA_SECURITY_PROTOCOL === "SASL_SSL",

    sasl: process.env.KAFKA_USERNAME && process.env.KAFKA_PASSWORD
        ? {
            mechanism: "plain",
            username: process.env.KAFKA_USERNAME,
            password: process.env.KAFKA_PASSWORD
        }
        : undefined,

    retry: {
        initialRetryTime: 300,
        retries: 5,
        maxRetryTime: 30000,
        factor: 2
    }
});

const producer = kafka.producer({
    createPartitioner: Partitioners.LegacyPartitioner
});

const consumer = kafka.consumer({
    groupId: process.env.KAFKA_GROUP_ID,

    retry: {
        initialRetryTime: 300,
        retries: 5,
        maxRetryTime: 30000
    }
});

const connectKafka = async () => {
    try {
        await producer.connect();
        console.log("Kafka Producer Connected Successfully");

        await consumer.connect();
        console.log("Kafka Consumer Connected Successfully");

    } catch (error) {
        console.error("Kafka Connection Failed:", error.message);
        process.exit(1);
    }
};

module.exports = {
    kafka,
    producer,
    consumer,
    connectKafka
};
