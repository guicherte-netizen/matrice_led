// Nombre total de LEDs à contrôler
const NB_LEDS = 96;

// Récupère la div qui contiendra les boutons représentant chaque LED
const panel = document.getElementById("panel");

// ===== Variables pour la connexion BLE =====
let device;               // Objet représentant le périphérique ESP32 BLE sélectionné
let ledCharacteristic;    // Characteristic BLE pour envoyer les commandes

// UUID du service BLE et de la characteristic définis dans le code Arduino
const SERVICE_UUID = "12345678-1234-5678-1234-56789abcdef0";      // Identifiant unique du service
const CHARACTERISTIC_UUID = "abcdef01-1234-5678-1234-56789abcdef0"; // Identifiant unique de la characteristic

// ===== Connexion BLE =====
// Bouton HTML pour établir la connexion avec l'ESP32
document.getElementById("connect").addEventListener("click", async () => {
  try {
    // Ouvre la fenêtre de sélection BLE et recherche un périphérique nommé "ESP32_LED_PANEL"
    device = await navigator.bluetooth.requestDevice({
      filters: [{ name: "ESP32_LED_PANEL" }],   // Nom visible du périphérique
      optionalServices: [SERVICE_UUID]         // Services supplémentaires à utiliser
    });

    // Connexion GATT (protocole BLE) au périphérique sélectionné
    const server = await device.gatt.connect();

    // Récupération du service BLE correspondant à SERVICE_UUID
    const service = await server.getPrimaryService(SERVICE_UUID);

    // Récupération de la characteristic BLE pour envoyer les commandes LED
    ledCharacteristic = await service.getCharacteristic(CHARACTERISTIC_UUID);

    // Notification utilisateur : connexion réussie
    alert("Connecté à l'ESP32 !");
  } catch (error) {
    console.error("Erreur Bluetooth :", error); // Affiche l’erreur dans la console si échec
  }
});

// ===== Création automatique des boutons LEDs dans le HTML =====
for (let i = 0; i < NB_LEDS; i++) {
  const btn = document.createElement("button");    // Crée un bouton pour chaque LED
  btn.classList.add("led-btn");                   // Ajoute la classe CSS pour le style
  btn.dataset.id = i;                             // Stocke l'index de la LED dans l'attribut data-id

  // ===== Événement au clic sur chaque LED =====
  btn.addEventListener("click", async () => {
    // Toggle de la classe "on" pour l'animation visuelle
    const newState = !btn.classList.contains("on");
    btn.classList.toggle("on"); // Si on clique, la LED HTML change de couleur

    // ===== Envoi de la commande à l'ESP32 via BLE =====
    if (!ledCharacteristic) return;  // Vérifie si la connexion BLE est établie

    try {
      // Prépare les données : [indexLED, état] → 2 octets
      const data = new Uint8Array([i, newState ? 1 : 0]);

      // Envoie la donnée à l'Arduino pour allumer/éteindre la LED correspondante
      await ledCharacteristic.writeValue(data);
    } catch (err) {
      console.error("Erreur d'envoi BLE :", err); // Affiche les erreurs d'envoi
    }
  });

  // Ajoute le bouton au panneau HTML
  panel.appendChild(btn);
}