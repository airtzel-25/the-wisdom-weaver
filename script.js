// Initialize Firebase (if not already done in index.html)
// Make sure to replace 'YOUR_FIREBASE_CONFIG' with your actual config
// const firebaseConfig = { /* YOUR_FIREBASE_CONFIG */ };
// firebase.initializeApp(firebaseConfig);
// --- Static Data ---
// A hardcoded list of classic sayings to ensure the app is always functional
const sayingsData = [
    { id: '1', text: "The only true wisdom is in knowing you know nothing.", author: "Socrates", category: "Philosophy" },
    { id: '2', text: "Be yourself; everyone else is already taken.", author: "Oscar Wilde", category: "Life" },
    { id: '3', text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt", category: "Inspiration" },
    { id: '4', text: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky", category: "Motivation" },
    { id: '5', text: "It is during our darkest moments that we must focus to see the light.", author: "Aristotle", category: "Inspiration" },
    { id: '6', text: "The journey of a thousand miles begins with a single step.", author: "Lao Tzu", category: "Life" },
    { id: '7', text: "The only thing necessary for the triumph of evil is for good men to do nothing.", author: "Edmund Burke", category: "Philosophy" },
    { id: '8', text: "To be yourself in a world that is constantly trying to make you something else is the greatest accomplishment.", author: "Ralph Waldo Emerson", category: "Life" },
    { id: '9', text: "In three words I can sum up everything I've learned about life: it goes on.", author: "Robert Frost", category: "Life" },
    { id: '10', text: "The best way to predict the future is to create it.", author: "Peter Drucker", category: "Motivation" },
    { id: '11', text: "The only thing that is constant is change.", author: "Heraclitus", category: "Philosophy" },
    { id: '12', text: "Happiness is not something readymade. It comes from your own actions.", author: "Dalai Lama", category: "Happiness" },
    { id: '13', text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb", category: "Motivation" },
    { id: '14', text: "A fool thinks himself to be wise, but a wise man knows himself to be a fool.", author: "William Shakespeare", category: "Philosophy" },
    { id: '15', text: "The secret of getting ahead is getting started.", author: "Mark Twain", category: "Motivation" },
    { id: '16', text: "I have not failed. I've just found 10,000 ways that won't work.", author: "Thomas A. Edison", category: "Inspiration" },
    { id: '17', text: "You only live once, but if you do it right, once is enough.", author: "Mae West", category: "Life" },
    { id: '18', text: "Not all those who wander are lost.", author: "J.R.R. Tolkien", category: "Inspiration" },
    { id: '19', text: "The unexamined life is not worth living.", author: "Socrates", category: "Philosophy" },
    { id: '20', text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill", category: "Motivation" },
];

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
const router = () => {
    const path = window.location.hash.slice(1) || '/';
    // Hide sidebar on navigation for mobile
    sidebar.classList.add('-translate-x-full');
    sidebar.classList.remove('translate-x-0');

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

const renderHomeView = () => {
    document.getElementById('current-year').textContent = new Date().getFullYear();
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