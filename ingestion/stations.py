"""Delhi NCR monitoring stations used by CityPulse.

Names and locations are real CPCB / state-board monitoring locations
(approximate published coordinates). ``base_pm25`` is a plausible
winter-season profile used only to seed the offline data generator --
it is NOT a live measurement.
"""
STATIONS = [
    # --- Delhi (10) ---
    {"station_id":"DEL-01","name":"Anand Vihar","city":"Delhi","lat":28.6502,"lng":77.3158,"base_pm25":118,"area_type":"traffic"},
    {"station_id":"DEL-02","name":"RK Puram","city":"Delhi","lat":28.5635,"lng":77.1869,"base_pm25":92,"area_type":"residential"},
    {"station_id":"DEL-03","name":"IGI Airport (T3)","city":"Delhi","lat":28.5623,"lng":77.1167,"base_pm25":88,"area_type":"airport"},
    {"station_id":"DEL-04","name":"Punjabi Bagh","city":"Delhi","lat":28.6685,"lng":77.1310,"base_pm25":102,"area_type":"traffic"},
    {"station_id":"DEL-05","name":"Rohini","city":"Delhi","lat":28.7495,"lng":77.0565,"base_pm25":98,"area_type":"residential"},
    {"station_id":"DEL-06","name":"Dwarka Sector 8","city":"Delhi","lat":28.5710,"lng":77.0718,"base_pm25":84,"area_type":"residential"},
    {"station_id":"DEL-07","name":"Mandir Marg","city":"Delhi","lat":28.6364,"lng":77.2010,"base_pm25":82,"area_type":"institutional"},
    {"station_id":"DEL-08","name":"Patparganj","city":"Delhi","lat":28.6237,"lng":77.2872,"base_pm25":106,"area_type":"industrial"},
    {"station_id":"DEL-09","name":"Wazirpur","city":"Delhi","lat":28.6822,"lng":77.1649,"base_pm25":112,"area_type":"industrial"},
    {"station_id":"DEL-10","name":"Lodhi Road (IMD)","city":"Delhi","lat":28.5918,"lng":77.2273,"base_pm25":76,"area_type":"institutional"},
    # --- Gurugram (4) ---
    {"station_id":"GGN-01","name":"Sector 51, Gurugram","city":"Gurugram","lat":28.4423,"lng":77.0652,"base_pm25":96,"area_type":"residential"},
    {"station_id":"GGN-02","name":"Vikas Sadan, Gurugram","city":"Gurugram","lat":28.4506,"lng":77.0263,"base_pm25":90,"area_type":"institutional"},
    {"station_id":"GGN-03","name":"Manesar","city":"Gurugram","lat":28.3573,"lng":76.9370,"base_pm25":104,"area_type":"industrial"},
    {"station_id":"GGN-04","name":"Golf Course Road, Gurugram","city":"Gurugram","lat":28.4512,"lng":77.0977,"base_pm25":86,"area_type":"traffic"},
    # --- Noida (4) ---
    {"station_id":"NOI-01","name":"Sector 62, Noida","city":"Noida","lat":28.6247,"lng":77.3578,"base_pm25":100,"area_type":"industrial"},
    {"station_id":"NOI-02","name":"Sector 116, Noida","city":"Noida","lat":28.5775,"lng":77.3942,"base_pm25":88,"area_type":"residential"},
    {"station_id":"NOI-03","name":"Sector 1, Noida","city":"Noida","lat":28.5899,"lng":77.3115,"base_pm25":94,"area_type":"industrial"},
    {"station_id":"NOI-04","name":"Knowledge Park III, Greater Noida","city":"Noida","lat":28.4728,"lng":77.4820,"base_pm25":82,"area_type":"institutional"},
    # --- Ghaziabad (3) ---
    {"station_id":"GHZ-01","name":"Vasundhara, Ghaziabad","city":"Ghaziabad","lat":28.6635,"lng":77.3680,"base_pm25":108,"area_type":"residential"},
    {"station_id":"GHZ-02","name":"Indirapuram, Ghaziabad","city":"Ghaziabad","lat":28.6409,"lng":77.3665,"base_pm25":102,"area_type":"residential"},
    {"station_id":"GHZ-03","name":"Loni, Ghaziabad","city":"Ghaziabad","lat":28.7515,"lng":77.2864,"base_pm25":122,"area_type":"industrial"},
    # --- Faridabad (3) ---
    {"station_id":"FBD-01","name":"Sector 16A, Faridabad","city":"Faridabad","lat":28.4330,"lng":77.3100,"base_pm25":92,"area_type":"residential"},
    {"station_id":"FBD-02","name":"Ballabgarh, Faridabad","city":"Faridabad","lat":28.3390,"lng":77.3180,"base_pm25":100,"area_type":"industrial"},
    {"station_id":"FBD-03","name":"NIT, Faridabad","city":"Faridabad","lat":28.4520,"lng":77.3060,"base_pm25":88,"area_type":"institutional"},
]
CITIES = sorted({s["city"] for s in STATIONS})
