/*
  SensorView Dashboard - ESP32 Data Sender

  This code does the following:
  1. Connects your ESP32 to your local Wi-Fi network.
  2. Simulates sensor readings for voltage and current.
     (You should replace this simulation with your actual sensor reading code).
  3. Formats the data into a JSON payload.
  4. Sends the data to your locally running SensorView dashboard application
     via an HTTP POST request to the /api/ingest endpoint.
  5. Prints the status of the request to the Serial Monitor for debugging.

  -------------------
  REQUIRED LIBRARIES
  -------------------
  - WiFi (comes with ESP32 board support)
  - HTTPClient (comes with ESP32 board support)
  - ArduinoJson: You must install this from the Arduino IDE's Library Manager.
    (Sketch -> Include Library -> Manage Libraries... -> Search for "ArduinoJson")

  -------------------
  WHAT YOU NEED TO DO
  -------------------
  1. Fill in your Wi-Fi network's name (SSID) and password below.
  2. Find your computer's local IP address.
     - Windows: Open Command Prompt and type `ipconfig`. Find the "IPv4 Address".
     - macOS/Linux: Open Terminal and type `ifconfig | grep "inet "`. Find the address that is not 127.0.0.1.
  3. Replace the placeholder IP address in the `serverName` variable with your computer's IP address.
  4. (Optional) Replace the `random()` functions with your actual sensor reading logic.
  5. Upload this code to your ESP32 and open the Serial Monitor.
*/

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// =================================================================
// 1. CONFIGURE YOUR SETTINGS HERE
// =================================================================

// IMPORTANT: Replace with your network credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// IMPORTANT: Replace with your computer's local IP address
// Example: "http://192.168.1.123:9002/api/ingest"
const char* serverName = "http://YOUR_COMPUTER_IP_ADDRESS:9002/api/ingest";

// =================================================================

void setup() {
  Serial.begin(115200);
  delay(100);

  WiFi.begin(ssid, password);
  Serial.println("Connecting to WiFi...");

  // Wait for connection
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("");
  Serial.println("WiFi Connected!");
  Serial.print("ESP32 IP Address: ");
  Serial.println(WiFi.localIP());
}

void loop() {
  // -----------------------------------------------------------------
  // 2. (OPTIONAL) REPLACE THIS SECTION WITH YOUR SENSOR READING CODE
  // -----------------------------------------------------------------
  // This example simulates sensor readings with random values.
  // Replace these lines with `analogRead()` or library calls for your specific sensors.
  float voltageValue = 230.0 + random(-50, 50) / 10.0; // Simulate voltage around 230V
  float currentValue = 10.0 + random(-20, 20) / 10.0;  // Simulate current around 10A
  // -----------------------------------------------------------------


  // Send the collected sensor data to the server
  sendSensorData("voltage-1", voltageValue);

  // Wait 5 seconds before sending the next reading
  delay(5000);

  sendSensorData("current-1", currentValue);

  // Wait 5 seconds before starting the loop again
  delay(5000);
}

/**
 * @brief Sends a single sensor reading to the server.
 * @param sensorId The ID of the sensor as defined in the dashboard (e.g., "voltage-1").
 * @param value The floating-point value of the sensor reading.
 */
void sendSensorData(String sensorId, float value) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverName);
    http.addHeader("Content-Type", "application/json");

    // Create a JSON document.
    // Use JsonDocument for efficient memory management with ArduinoJson V6+
    JsonDocument doc;
    doc["sensorId"] = sensorId;
    doc["value"] = value;

    // Serialize the JSON document to a String
    String requestBody;
    serializeJson(doc, requestBody);

    // Send the HTTP POST request
    int httpResponseCode = http.POST(requestBody);

    Serial.println("--------------------");
    Serial.print("Sending data for: ");
    Serial.println(sensorId);
    Serial.print("Value: ");
    Serial.println(value);
    Serial.print("Request Body: ");
    Serial.println(requestBody);
    Serial.print("HTTP Response code: ");
    Serial.println(httpResponseCode);

    // Check the response
    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println("Response body: ");
      Serial.println(response);
    } else {
      Serial.print("Error on sending POST request: ");
      Serial.println(httpResponseCode);
    }

    http.end(); // Free resources
  } else {
    Serial.println("WiFi Disconnected. Cannot send data.");
  }
}
