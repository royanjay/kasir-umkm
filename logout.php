<?php
// Memulai sesi untuk mengakses variabel sesi
session_start();

// Menghapus semua variabel sesi
session_unset();

// Menghancurkan sesi
session_destroy();

// Mengarahkan pengguna kembali ke halaman login
header('Location: login.php');

// Menghentikan eksekusi skrip lebih lanjut
exit;