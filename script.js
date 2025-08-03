// Initialize Firebase (if not already done in index.html)
// Make sure to replace 'YOUR_FIREBASE_CONFIG' with your actual config

const firebaseConfig = {
  apiKey: "AIzaSyAdsaR1yg-Wr01WnJe7wKXEYNHkwg7bBtk",
  authDomain: "the-wisdom-weaver.firebaseapp.com",
  projectId: "the-wisdom-weaver",
  storageBucket: "the-wisdom-weaver.firebasestorage.app",
  messagingSenderId: "246066486688",
  appId: "1:246066486688:web:40e2a691df49b0ea8358c5",
  measurementId: "G-HP1B06TZZH"
};
firebase.initializeApp(firebaseConfig);

// --- DOM Elements ---
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const loginStatusElement = document.getElementById('login-status');
const contentWrapper = document.getElementById('content-wrapper');
const sidebar = document.getElementById('sidebar');
const hamburgerBtn = document.getElementById('hamburger-menu-btn');
const closeSidebarBtn = document.getElementById('close-sidebar-btn');

// --- Firebase References ---
const db = firebase.firestore();

// --- Router Logic ---
const router = async () => {
    const path = window.location.hash.slice(1) || '/';
    // Hide sidebar on navigation for mobile
    sidebar.classList.add('-translate-x-full'); // Ensure sidebar is hidden on initial load and navigation
    sidebar.classList.remove('translate-x-0'); //

    if (path === '/') {
        renderHomeView();
    } else if (path === '/browse') {
        renderBrowseView();
    } else {
        render404View();
    }
};

// Handle Firebase Auth state changes
firebase.auth().onAuthStateChanged(async (user) => {
    if (user) {
 await updateLoginStatus(user);
    }
};

// Attach router to hashchange and load events
window.addEventListener('hashchange', router);
window.addEventListener('load', router);

// --- Helper Functions and Components ---

// Toast notifications (kept for potential future use)
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.classList.add('p-3', 'rounded-lg', 'shadow-md', 'text-white', 'text-sm', 'mb-2', 'fade-in');

    let bgColor = '';
    switch (type) {
        case 'success':
            bgColor = 'bg-green-500';
            break;
        case 'error':
            bgColor = 'bg-red-500';
            break;
        case 'info':
        default:
            bgColor = 'bg-blue-500';
            break;
    }
    toast.classList.add(bgColor);
    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.remove('fade-in');
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

// Card component for a single saying
const sayingCard = (saying) => {
    return `
        <div class="saying-card bg-white p-6 rounded-xl shadow-lg border border-gray-200 flex flex-col justify-between">
            <div>
                <p class="text-xl font-medium text-gray-800 italic mb-4">"${saying.text}"</p>
                <p class="text-sm text-gray-500 font-semibold text-right">- ${saying.author || 'Unknown'}</p>
            </div>
            <div class="mt-4 flex items-center justify-end border-t border-gray-100 pt-4">
                <button class="share-btn text-gray-400 hover:text-blue-500 transition-colors duration-200" onclick="copyToClipboard('${saying.text} - ${saying.author}')">
                    <i class="fas fa-share-alt text-lg"></i>
                </button>
            </div>
        </div>
    `;
};

// Renders a list of saying cards
const renderSayingCardList = (sayings) => {
    if (sayings.length === 0) {
        return `<p class="text-center text-gray-500">No sayings found.</p>`;
    }
    return `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            ${sayings.map(s => sayingCard(s)).join('')}
        </div>
    `;
};

// Copy text to clipboard - Made globally accessible
window.copyToClipboard = (text) => {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    showToast('Copied to clipboard!', 'success');
};

// --- Firebase Data Functions ---

async function fetchSayingsFromFirestore() {
    try {
        const snapshot = await db.collection('sayings').get();
        const sayings = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
 return sayings;
    } catch (error) {
        console.error('Error fetching sayings:', error);
        showToast('Error fetching sayings.', 'error');
 return []; // Return empty array on error
    }
}

// Update login status display
const updateLoginStatus = async (user) => {
    if (user) {
 // User is signed in, fetch their username from Firestore
        const userDoc = await db.collection('users').doc(user.uid).get();
        const username = userDoc.exists ? userDoc.data().username : user.email; // Use email if username not found

        loginStatusElement.innerHTML = `
            <span class="text-gray-700">Welcome, ${username}!</span>
            <button id="logout-button" class="ml-4 px-3 py-1 bg-red-500 text-white text-sm rounded-md hover:bg-red-600 transition-colors">Logout</button>
        `;
        document.getElementById('logout-button').addEventListener('click', handleLogout);
        // Hide login/signup forms
        if (loginForm) loginForm.style.display = 'none';
        if (signupForm) signupForm.style.display = 'none';
    } else {
        // User is signed out
        loginStatusElement.innerHTML = ''; // Clear status
        // Show login/signup forms
        if (loginForm) loginForm.style.display = 'flex';
        if (signupForm) signupForm.style.display = 'flex';
    }
};

// Handle login form submission
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = loginForm['login-email'].value;
        const password = loginForm['login-password'].value;

        try {
            await firebase.auth().signInWithEmailAndPassword(email, password);
            showToast('Logged in successfully!', 'success');
            loginForm.reset();
        } catch (error) {
            showToast(`Login failed: ${error.message}`, 'error');
        }
    });
}

// Handle signup form submission
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = signupForm['signup-name'].value;
        const username = signupForm['signup-username'].value;
        const email = signupForm['signup-email'].value;
        const password = signupForm['signup-password'].value;

        try {
            const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Create a user document in Firestore
            await db.collection('users').doc(user.uid).set({
                name: name,
                username: username,
                email: email // Store email for potential future use, but don't make it public by default
            });

            showToast('Account created and logged in!', 'success');
            signupForm.reset();
        } catch (error) {
            showToast(`Signup failed: ${error.message}`, 'error');
        }
    });
}

// Handle logout
const handleLogout = async () => {
    try {
        await firebase.auth().signOut();
        showToast('Logged out successfully!', 'info');
    } catch (error) {
        showToast(`Logout failed: ${error.message}`, 'error');
    }
};

// --- Page Render Functions ---

const renderHomeView = async () => {
    document.getElementById('current-year').textContent = new Date().getFullYear();
    const sayingsData = await fetchSayingsFromFirestore(); // Fetch data
    const dailySpark = sayingsData[Math.floor(Math.random() * sayingsData.length)];

    contentWrapper.innerHTML = `
 <div class="p-4 space-y-8">
            <section>
                <h2 class="text-3xl font-bold mb-4">Daily Spark</h2>
                <div class="bg-blue-600 text-white p-8 rounded-2xl shadow-xl flex flex-col space-y-4">
                    <p class="text-2xl font-medium italic">"${dailySpark.text}"</p>
                    <p class="text-lg font-semibold text-right">- ${dailySpark.author}</p>
                </div>
            </section>

            <section>
                <h2 class="text-2xl font-bold mb-4">All Sayings</h2>
                ${renderSayingCardList(sayingsData.slice(0, 3))}
            </section>

            <div class="text-center">
                <a href="#/browse" class="inline-block bg-blue-6