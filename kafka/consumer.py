"""Kafka consumer stub: reads `citypulse.aqi` and hands records to Silver."""
import json
TOPIC = "citypulse.aqi"
def consume(bootstrap="localhost:9092", group="citypulse-silver"):
    from kafka import KafkaConsumer
    c = KafkaConsumer(TOPIC, bootstrap_servers=bootstrap, group_id=group,
                      value_deserializer=lambda v: json.loads(v.decode()))
    for msg in c:
        yield msg.value
