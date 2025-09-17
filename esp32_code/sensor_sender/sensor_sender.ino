#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// ===============================================================
//                          CONFIGURATIONS
// ===============================================================

// 1. WIFI CREDENTIALS
// Replace with your network credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";


// 2. SERVER ADDRESS
// Replace with your computer's local IP address from Step 1.
// It should look like: "http://192.168.1.123:9002/api/ingest"
const char* serverName = "http://YOUR_COMPUTER_IP_ADDRESS:9002/api/ingest";


// ===============================================================
//                      END OF CONFIGURATIONS
// ===============================================================


void setup() {
  Serial.begin(115200);
  delay(1000);

  WiFi.begin(ssid, password);
  Serial.println("Connecting to WiFi...");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected to WiFi");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
}

void loop() {
  // Simulate sensor readings. Replace these with your actual sensor reading code.
  float voltageValue = 230.0 + random(-50, 50) / 10.0; // e.g. 225.0 to 235.0
  float currentValue = 10.0 + random(-20, 20) / 10.0;  // e.g. 8.0 to 12.0

  // Send voltage data
  sendSensorData("voltage-1", voltageValue);
  delay(2000); // Wait 2 seconds

  // Send current data
  sendSensorData("current-1", currentValue);
  delay(2000); // Wait 2 seconds
}

void sendSensorData(String sensorId, float value) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverName);
    http.addHeader("Content-Type", "application/json");

    // Create JSON document
    JsonDocument doc;
    doc["sensorId"] = sensorId;
    doc["value"] = value;

    // Serialize JSON document to string
    String requestBody;
    serializeJson(doc, requestBody);

    Serial.print("Sending POST to server: ");
    Serial.println(serverName);
    Serial.println(requestBody);


    // Send POST request
    int httpResponseCode = http.POST(requestBody);

    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.print("HTTP Response code: ");
      Serial.println(httpResponseCode);
      Serial.println(response);
    } else {
      Serial.print("Error on sending POST: ");
      Serial.println(httpResponseCode);
    }

    http.end();
  } else {
    Serial.println("WiFi Disconnected");
  }
}
