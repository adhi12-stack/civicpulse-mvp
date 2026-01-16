console.log("JS LOADED");

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyB7UnTts7AVXCheJS13wRw6SAaADGnkMlU",
  authDomain: "ai-civic-web-mvp-44868.firebaseapp.com",
  projectId: "ai-civic-web-mvp-44868",
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Firestore
const db = firebase.firestore();

// Location variables
let userLat = null;
let userLng = null;

// Get user location
function getLocation() {
  if (!navigator.geolocation) {
    alert("Geolocation not supported");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      userLat = pos.coords.latitude;
      userLng = pos.coords.longitude;
      document.getElementById("locationStatus").innerText = "Location added";
    },
    () => {
      alert("Location access denied");
    }
  );
}

// Add issue (NO IMAGE)
function addIssue() {
  const text = document.getElementById("issueText").value;
  const category = document.getElementById("category").value;

  if (!text) {
    alert("Please describe the issue");
    return;
  }

  if (userLat === null || userLng === null) {
    alert("Please add location");
    return;
  }

  db.collection("issues").add({
    text: text,
    category: category,
    location: {
      lat: userLat,
      lng: userLng,
    },
    votes: 0,
    timestamp: new Date(),
  });

  document.getElementById("issueText").value = "";
}

// Live issues feed
db.collection("issues")
  .orderBy("timestamp", "desc")
  .onSnapshot((snapshot) => {
    const list = document.getElementById("issuesList");
    list.innerHTML = "";

    if (snapshot.size === 0) {
      list.innerHTML = "<p>No issues yet</p>";
      return;
    }

    snapshot.forEach((doc) => {
      const d = doc.data();

      list.innerHTML += `
  <div class="issue">
    <span class="badge ${d.category}">${d.category}</span>
    <p>${d.text}</p>
    <p style="font-size:12px;color:#555;">
      ${d.location
        ? `📍 ${d.location.lat.toFixed(4)}, ${d.location.lng.toFixed(4)}`
        : "📍 Location not provided"}
    </p>
    <p>Votes: ${d.votes}</p>
    <button onclick="vote('${doc.id}', ${d.votes})">+</button>
  </div>
`;

    });
  });

// Vote function
function vote(id, currentVotes) {
  db.collection("issues")
    .doc(id)
    .update({
      votes: currentVotes + 1,
    });
}
