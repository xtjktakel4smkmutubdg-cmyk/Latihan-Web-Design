import { createClient } from '@supabase/supabase-js'

// Replace with your actual Supabase URL and anon key
const supabaseUrl = 'https://wpxbjavmcnfarwhzwcbm.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndweGJqYXZtY25mYXJ3aHp3Y2JtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc5MjAzMDMsImV4cCI6MjA5MzQ5NjMwM30.3GG9mYP2k7dZCZTb1U_lsmOpTeUTXubec1Y50dithh4'
const supabase = createClient(supabaseUrl, supabaseKey)

// Application State
let currentUser = null;
let userProfile = null;
let currentMode = 'login'; // login or register

// DOM Elements
const navHome = document.getElementById('nav-home');
const navGallery = document.getElementById('nav-gallery');
const navAdmin = document.getElementById('nav-admin');
const pageHome = document.getElementById('page-home');
const pageGallery = document.getElementById('page-gallery');
const pageAdmin = document.getElementById('page-admin');
const authNav = document.getElementById('auth-nav');

// Navigation
function showPage(pageId) {
    pageHome.style.display = 'none';
    pageGallery.style.display = 'none';
    pageAdmin.style.display = 'none';

    document.getElementById(pageId).style.display = 'block';

    // Update active nav
    document.querySelectorAll('.navbar-links .nav-item').forEach(el => el.classList.remove('active'));
    if(pageId === 'page-home') navHome.parentElement.classList.add('active');
    if(pageId === 'page-gallery') {
        navGallery.parentElement.classList.add('active');
        loadGallery();
    }
    if(pageId === 'page-admin') {
        navAdmin.parentElement.classList.add('active');
        loadAdminFiles();
    }
}

navHome.addEventListener('click', (e) => { e.preventDefault(); showPage('page-home'); });
navGallery.addEventListener('click', (e) => { e.preventDefault(); showPage('page-gallery'); });
navAdmin.addEventListener('click', (e) => { e.preventDefault(); showPage('page-admin'); });

// Authentication
async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    currentUser = session?.user || null;

    if (currentUser) {
        // Fetch profile
        const { data, error } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', currentUser.id)
            .single();

        userProfile = data;

        authNav.innerHTML = `
            <span class="navbar-text mr-3">${currentUser.email}</span>
            <button class="btn btn-outline-danger" id="btn-logout">Logout</button>
        `;
        document.getElementById('btn-logout').addEventListener('click', handleLogout);

        if (userProfile && userProfile.role === 'admin') {
            document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'block');
        } else {
            document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
        }
    } else {
        authNav.innerHTML = `<button class="btn btn-outline-light" id="btn-login" data-toggle="modal" data-target="#loginModal">Login</button>`;
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
    }
}

async function handleLogout() {
    await supabase.auth.signOut();
    userProfile = null;
    currentUser = null;
    checkUser();
    showPage('page-home');
}

// Auth Form
const toggleAuth = document.getElementById('toggle-auth');
const authForm = document.getElementById('auth-form');
const btnSubmitAuth = document.getElementById('btn-submit-auth');

toggleAuth.addEventListener('click', (e) => {
    e.preventDefault();
    if (currentMode === 'login') {
        currentMode = 'register';
        btnSubmitAuth.textContent = 'Daftar';
        toggleAuth.textContent = 'Sudah punya akun? Login di sini.';
    } else {
        currentMode = 'login';
        btnSubmitAuth.textContent = 'Login';
        toggleAuth.textContent = 'Belum punya akun? Daftar di sini.';
    }
});

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;

    try {
        if (currentMode === 'login') {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;
        } else {
            const { error } = await supabase.auth.signUp({ email, password });
            if (error) throw error;
            alert('Pendaftaran berhasil. Silakan cek email Anda atau coba login.');
        }
        $('#loginModal').modal('hide');
        checkUser();
    } catch (error) {
        alert('Error: ' + error.message);
    }
});

// Canvas Interaction
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');
let elements = [];
let img = new Image();
img.src = 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Borobudur_Temple.jpg/320px-Borobudur_Temple.jpg'; // Sample image

let x = canvas.width / 2;
let y = canvas.height / 2;
let targetX = x;
let targetY = y;

// Keyboard input
document.addEventListener('keydown', (e) => {
    const speed = 10;
    if (e.key === 'ArrowUp') targetY -= speed;
    if (e.key === 'ArrowDown') targetY += speed;
    if (e.key === 'ArrowLeft') targetX -= speed;
    if (e.key === 'ArrowRight') targetX += speed;
});

// Mouse input
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    targetX = e.clientX - rect.left;
    targetY = e.clientY - rect.top;
});

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Smooth animation
    x += (targetX - x) * 0.1;
    y += (targetY - y) * 0.1;

    if (img.complete) {
        ctx.drawImage(img, x - img.width/4, y - img.height/4, img.width/2, img.height/2);
    } else {
        ctx.fillStyle = 'red';
        ctx.fillRect(x - 25, y - 25, 50, 50);
    }

    ctx.fillStyle = 'black';
    ctx.font = '16px Arial';
    ctx.fillText('Klik atau gunakan panah keyboard untuk memindahkan gambar', 10, 20);

    requestAnimationFrame(draw);
}

img.onload = () => {
    draw();
};

// CRUD Files
const fileForm = document.getElementById('file-form');

document.getElementById('btn-add-file').addEventListener('click', () => {
    fileForm.reset();
    document.getElementById('file-id').value = '';
    document.getElementById('fileModalTitle').textContent = 'Tambah Berkas';
});

fileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('file-id').value;
    const title = document.getElementById('file-title').value;
    const description = document.getElementById('file-description').value;
    const url = document.getElementById('file-url').value;
    const type = document.getElementById('file-type').value;

    const fileData = { title, description, url, type, uploaded_by: currentUser.id };

    try {
        if (id) {
            const { error } = await supabase.from('file').update(fileData).eq('id', id);
            if (error) throw error;
        } else {
            const { error } = await supabase.from('file').insert([fileData]);
            if (error) throw error;
        }
        $('#fileModal').modal('hide');
        loadAdminFiles();
        loadGallery(); // Refresh gallery if visible
    } catch (error) {
        alert('Error: ' + error.message);
    }
});

async function loadAdminFiles() {
    if (!userProfile || userProfile.role !== 'admin') return;

    const { data, error } = await supabase.from('file').select('*').order('created_at', { ascending: false });
    if (error) {
        console.error('Error fetching files:', error);
        return;
    }

    const tbody = document.getElementById('admin-files-table');
    tbody.innerHTML = '';

    data.forEach(file => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${file.type === 'image' ? `<img src="${file.url}" style="height:50px;">` : 'Video'}</td>
            <td>${file.title}</td>
            <td>${file.type}</td>
            <td>
                <button class="btn btn-sm btn-warning btn-edit" data-id="${file.id}">Edit</button>
                <button class="btn btn-sm btn-danger btn-delete" data-id="${file.id}">Hapus</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // Attach event listeners to generated buttons
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.target.getAttribute('data-id');
            const file = data.find(f => f.id === id);
            if (file) {
                document.getElementById('file-id').value = file.id;
                document.getElementById('file-title').value = file.title;
                document.getElementById('file-description').value = file.description;
                document.getElementById('file-url').value = file.url;
                document.getElementById('file-type').value = file.type;
                document.getElementById('fileModalTitle').textContent = 'Edit Berkas';
                $('#fileModal').modal('show');
            }
        });
    });

    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            if (confirm('Yakin ingin menghapus?')) {
                const id = e.target.getAttribute('data-id');
                const { error } = await supabase.from('file').delete().eq('id', id);
                if (error) alert('Error: ' + error.message);
                else loadAdminFiles();
            }
        });
    });
}

// Gallery Display, Filtering, and Sorting
let allFiles = [];

async function loadGallery() {
    const { data, error } = await supabase.from('file').select('*');
    if (error) {
        console.error('Error fetching files:', error);
        return;
    }
    allFiles = data;
    renderGallery();
}

function renderGallery() {
    const filterText = document.getElementById('filter-input').value.toLowerCase();
    const sortVal = document.getElementById('sort-select').value;

    // Filter
    let filtered = allFiles.filter(f =>
        f.title.toLowerCase().includes(filterText) ||
        (f.description && f.description.toLowerCase().includes(filterText))
    );

    // Sort
    filtered.sort((a, b) => {
        if (sortVal === 'newest') return new Date(b.created_at) - new Date(a.created_at);
        if (sortVal === 'oldest') return new Date(a.created_at) - new Date(b.created_at);
        if (sortVal === 'title_asc') return a.title.localeCompare(b.title);
        if (sortVal === 'title_desc') return b.title.localeCompare(a.title);
        return 0;
    });

    const container = document.getElementById('gallery-container');
    container.innerHTML = '';

    if (filtered.length === 0) {
        container.innerHTML = '<div class="col-12 text-center"><p>Tidak ada data ditemukan.</p></div>';
        return;
    }

    filtered.forEach(file => {
        const div = document.createElement('div');
        div.className = 'col-md-4 gallery-item';

        let mediaHtml = '';
        if (file.type === 'image') {
            mediaHtml = `<img src="${file.url}" alt="${file.title}" class="img-thumbnail">`;
        } else if (file.type === 'video') {
            mediaHtml = `<video src="${file.url}" controls class="img-thumbnail"></video>`;
        }

        div.innerHTML = `
            <div class="card">
                ${mediaHtml}
                <div class="card-body">
                    <h5 class="card-title">${file.title}</h5>
                    <p class="card-text">${file.description || ''}</p>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

document.getElementById('filter-input').addEventListener('input', renderGallery);
document.getElementById('sort-select').addEventListener('change', renderGallery);

// Initialize
checkUser();
