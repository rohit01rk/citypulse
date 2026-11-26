"""Kafka producer stub: streams live station readings to `citypulse.aqi`.

Production path only (requires kafka-python + a broker from
docker-compose.yml). The demo pipeline uses the batch generator,
which emits the identical record schema.
"""
import json
TOPIC = "citypulse.aqi"
def produce(records, bootstrap="localhost:9092"):
    from kafka import KafkaProducer
    p = KafkaProducer(bootstrap_servers=bootstrap, value_serializer=lambda v: json.dumps(v).encode())
    for r in records:
        p.send(TOPIC, key=r["station_id"].encode(), value=r)
    p.flush()
