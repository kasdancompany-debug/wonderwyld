// WonderEngine "simple station": ESP32 + PN532 NFC reader + WS2812 LEDs.
// Goes inside a mushroom, coin, egg, singing stone, potion jar or rune stone.
// When a wand/band/book/medallion touches it, it sends the chip ID to the
// game server and plays the light effect the server asks for:
//   found / celebrate / already / wrong / locked / idle / glow
// It also checks in every 30 seconds so the admin dashboard shows it online.
//
// Libraries (Arduino Library Manager): "Adafruit PN532", "Adafruit NeoPixel".
// Board: any ESP32 dev board. Wiring (PN532 in I2C mode: set its DIP switches to I2C):
//   PN532 SDA -> GPIO21, SCL -> GPIO22, IRQ -> GPIO4, RSTO -> GPIO5, VCC -> 3V3, GND -> GND
//   LED ring DIN -> GPIO13 (through a 330 ohm resistor), 5V -> 5V, GND -> GND
//
// NOTE: written as a starting point, not yet tested on real hardware.

#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_PN532.h>
#include <Adafruit_NeoPixel.h>

// ---- change these for each station ----
const char* WIFI_SSID   = "Wonderwyld-Devices";
const char* WIFI_PASS   = "change-me";
const char* SERVER      = "http://192.168.1.10:8080";
const char* STATION_ID  = "mooncap";     // must match an id in content/stations.json
const char* READER_KEY  = "";            // match READER_KEY on the server if you set one
const uint32_t COLOR    = 0x9FB7FF;      // this object's glow color ("led" in stations.json)

#define PN532_IRQ  4
#define PN532_RST  5
#define LED_PIN    13
#define LED_COUNT  16

Adafruit_PN532 nfc(PN532_IRQ, PN532_RST);
Adafruit_NeoPixel ring(LED_COUNT, LED_PIN, NEO_GRB + NEO_KHZ800);

String lastId;
unsigned long lastReadAt = 0;
unsigned long lastBeat = 0;

void fill(uint32_t c, uint8_t brightness) {
  ring.setBrightness(brightness);
  for (int i = 0; i < LED_COUNT; i++) ring.setPixelColor(i, c);
  ring.show();
}

void spin(uint32_t c) {  // "spell cast" swirl
  for (int lap = 0; lap < 3; lap++)
    for (int i = 0; i < LED_COUNT; i++) {
      ring.clear();
      for (int t = 0; t < 4; t++) ring.setPixelColor((i + t) % LED_COUNT, c);
      ring.setBrightness(200);
      ring.show();
      delay(20);
    }
}

void breathe() {  // idle glow so kids know where to tap
  float b = (sin(millis() / 700.0) + 1) / 2;
  fill(COLOR, 20 + b * 60);
}

void rainbow() {  // quest complete!
  for (int j = 0; j < 256 * 2; j += 4) {
    for (int i = 0; i < LED_COUNT; i++) ring.setPixelColor(i, ring.ColorHSV((i * 65536 / LED_COUNT) + j * 256));
    ring.setBrightness(255);
    ring.show();
    delay(8);
  }
}

void blink(uint32_t c, int times, int ms) {
  for (int i = 0; i < times; i++) { fill(c, 200); delay(ms); fill(0, 0); delay(ms); }
}

void playEffect(const String& effect) {
  if (effect == "found") { spin(COLOR); fill(COLOR, 255); delay(1200); }
  else if (effect == "celebrate") { spin(COLOR); rainbow(); }
  else if (effect == "already") { fill(COLOR, 120); delay(800); }
  else if (effect == "wrong") { blink(0xFF0000, 3, 150); }
  else if (effect == "locked" || effect == "idle") { blink(COLOR, 2, 250); }
  else { spin(COLOR); }  // glow / anything new
}

// Tiny JSON helper: pulls "effect":"..." out of the server's reply.
String effectFrom(const String& body) {
  int i = body.indexOf("\"effect\":\"");
  if (i < 0) return "";
  i += 10;
  return body.substring(i, body.indexOf('"', i));
}

int post(const char* path, const String& json, String* reply) {
  HTTPClient http;
  http.begin(String(SERVER) + path);
  http.setTimeout(3000);
  http.addHeader("Content-Type", "application/json");
  if (strlen(READER_KEY)) http.addHeader("x-reader-key", READER_KEY);
  int code = http.POST(json);
  if (reply && code > 0) *reply = http.getString();
  http.end();
  return code;
}

void setup() {
  Serial.begin(115200);
  ring.begin();
  fill(0x3030FF, 40);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(300); Serial.print("."); }
  Serial.printf("\nWiFi OK %s\n", WiFi.localIP().toString().c_str());

  nfc.begin();
  if (!nfc.getFirmwareVersion()) {
    Serial.println("PN532 not found, check wiring");
    while (true) { fill(0xFF0000, 80); delay(500); fill(0, 0); delay(500); }
  }
  nfc.SAMConfig();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) WiFi.reconnect();
  breathe();
  if (millis() - lastBeat > 30000) {
    lastBeat = millis();
    post("/api/heartbeat", String("{\"stationId\":\"") + STATION_ID + "\"}", nullptr);
  }

  uint8_t uid[7];
  uint8_t len;
  if (!nfc.readPassiveTargetID(PN532_MIFARE_ISO14443A, uid, &len, 50)) return;

  String id;
  for (uint8_t i = 0; i < len; i++) { if (uid[i] < 16) id += "0"; id += String(uid[i], HEX); }
  id.toUpperCase();

  // Ignore the same wand resting on the object.
  if (id == lastId && millis() - lastReadAt < 3000) return;
  lastId = id;
  lastReadAt = millis();

  spin(COLOR);  // instant feedback while we ask the server
  String reply;
  int code = post("/api/tap", String("{\"tagId\":\"") + id + "\",\"stationId\":\"" + STATION_ID + "\"}", &reply);
  Serial.printf("Tag %s -> %d %s\n", id.c_str(), code, reply.c_str());
  if (code == 200) playEffect(effectFrom(reply));
  else blink(0xFF3000, 4, 100);  // server unreachable: tell staff, not kids
}
