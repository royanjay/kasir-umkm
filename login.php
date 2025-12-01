 <?php
    session_start();

    // Cek jika ada permintaan logout
    if (isset($_GET['logout']) && $_GET['logout'] == '1') {
        // Hapus semua variabel sesi
        session_unset();
        // Hancurkan sesi
        session_destroy();
    }

    // Redirect if already logged in
    if (isset($_SESSION['logged_in']) && $_SESSION['logged_in'] === true) {
        header('Location: index.php');
        exit;
    }

    $error = '';

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $username = $_POST['username'] ?? '';
        $password = $_POST['password'] ?? '';

        // Default credentials: admin / admin123
        if ($username === 'admin' && $password === 'admin123') {
            $_SESSION['logged_in'] = true;
            $_SESSION['username'] = $username;
            header('Location: index.php');
            exit;
        } else {
            $error = 'Username atau password salah!';
        }
    }
    ?>
 <!DOCTYPE html>
 <html lang="id">

 <head>
     <meta charset="UTF-8">
     <meta name="viewport" content="width=device-width, initial-scale=1.0">
     <title>Login - Aplikasi Kasir UMKM</title>
     <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.1/font/bootstrap-icons.min.css">
     <style>
         * {
             margin: 0;
             padding: 0;
             box-sizing: border-box;
         }

         body {
             font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
             background: linear-gradient(135deg, #6F4E37 0%, #3E2723 100%);
             min-height: 100vh;
             display: flex;
             align-items: center;
             justify-content: center;
             padding: 20px;
             position: relative;
             overflow: hidden;
         }

         /* Coffee beans background decoration */
         body::before {
             content: "";
             position: absolute;
             top: 0;
             left: 0;
             width: 100%;
             height: 100%;
             background-image: radial-gradient(circle at 10% 20%, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
                 radial-gradient(circle at 30% 70%, rgba(255, 255, 255, 0.05) 2px, transparent 2px),
                 radial-gradient(circle at 70% 40%, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
                 radial-gradient(circle at 90% 90%, rgba(255, 255, 255, 0.05) 2px, transparent 2px);
             background-size: 200px 200px;
             z-index: 0;
         }

         .login-container {
             background: #FFF8E1;
             border-radius: 20px;
             box-shadow: 0 15px 50px rgba(62, 39, 35, 0.3);
             overflow: hidden;
             max-width: 400px;
             width: 100%;
             position: relative;
             z-index: 1;
             border: 1px solid rgba(255, 255, 255, 0.2);
         }

         .login-header {
             background: linear-gradient(135deg, #8D6E63 0%, #5D4037 100%);
             color: white;
             padding: 30px;
             text-align: center;
             position: relative;
         }

         .login-header::after {
             content: "";
             position: absolute;
             bottom: 0;
             left: 0;
             width: 100%;
             height: 10px;
             background: repeating-linear-gradient(45deg,
                     #6F4E37,
                     #6F4E37 10px,
                     #8D6E63 10px,
                     #8D6E63 20px);
         }

         .login-header h1 {
             font-size: 1.8em;
             margin-bottom: 5px;
         }

         .login-header p {
             opacity: 0.9;
             font-size: 0.9em;
         }

         .login-icon {
             font-size: 3em;
             margin-bottom: 10px;
             filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
         }

         .login-body {
             padding: 30px;
             background: #FFF8E1;
         }

         .form-group {
             margin-bottom: 20px;
         }

         .form-group label {
             display: block;
             margin-bottom: 8px;
             font-weight: 600;
             color: #5D4037;
         }

         .input-group {
             position: relative;
         }

         .input-group i {
             position: absolute;
             left: 15px;
             top: 50%;
             transform: translateY(-50%);
             color: #8D6E63;
         }

         .form-group input {
             width: 100%;
             padding: 12px 15px 12px 45px;
             border: 2px solid #D7CCC8;
             border-radius: 25px;
             font-size: 1em;
             transition: all 0.3s;
             background: white;
         }

         .form-group input:focus {
             outline: none;
             border-color: #8D6E63;
             box-shadow: 0 0 0 3px rgba(141, 110, 99, 0.2);
         }

         .btn-login {
             width: 100%;
             padding: 15px;
             background: linear-gradient(135deg, #8D6E63 0%, #5D4037 100%);
             color: white;
             border: none;
             border-radius: 25px;
             font-size: 1.1em;
             font-weight: 600;
             cursor: pointer;
             transition: all 0.3s;
             position: relative;
             overflow: hidden;
             margin-top: 10px;
         }

         .btn-login::before {
             content: "";
             position: absolute;
             top: 0;
             left: -100%;
             width: 100%;
             height: 100%;
             background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
             transition: left 0.5s;
         }

         .btn-login:hover::before {
             left: 100%;
         }

         .btn-login:hover {
             transform: translateY(-2px);
             box-shadow: 0 5px 20px rgba(93, 64, 55, 0.4);
         }

         .error-message {
             background: #EFEBE9;
             color: #5D4037;
             padding: 12px;
             border-radius: 25px;
             margin-bottom: 20px;
             text-align: center;
             font-weight: 600;
             border-left: 4px solid #8D6E63;
         }

         .login-footer {
             text-align: center;
             margin-top: 20px;
             color: #8D6E63;
             font-size: 0.9em;
         }

         .credentials-hint {
             background: #EFEBE9;
             color: #5D4037;
             padding: 12px;
             border-radius: 25px;
             margin-top: 20px;
             font-size: 0.85em;
             text-align: center;
             border: 1px dashed #A1887F;
         }

         /* Coffee cup animation */
         .coffee-cup {
             position: absolute;
             bottom: -20px;
             right: -20px;
             width: 100px;
             height: 100px;
             opacity: 0.1;
             transform: rotate(-15deg);
             z-index: 0;
         }

         /* Responsive adjustments */
         @media (max-width: 480px) {
             .login-container {
                 max-width: 100%;
             }
         }
     </style>
 </head>

 <body>
     <div class="login-container">
         <div class="login-header">
             <div class="login-icon">☕</div>
             <h1>Aplikasi Kasir UMKM</h1>
             <p>Silakan login untuk melanjutkan</p>
         </div>
         <div class="login-body">
             <?php if ($error): ?>
                 <div class="error-message"><?php echo $error; ?></div>
             <?php endif; ?>

             <form method="POST" action="">
                 <div class="form-group">
                     <label for="username">Username</label>
                     <div class="input-group">
                         <i class="bi bi-person-fill"></i>
                         <input type="text" id="username" name="username" required autocomplete="username">
                     </div>
                 </div>
                 <div class="form-group">
                     <label for="password">Password</label>
                     <div class="input-group">
                         <i class="bi bi-lock-fill"></i>
                         <input type="password" id="password" name="password" required autocomplete="current-password">
                     </div>
                 </div>
                 <button type="submit" class="btn-login">Login</button>
             </form>

             <div class="credentials-hint">
                 <strong>Default Credentials:</strong><br>
                 Username: admin<br>
                 Password: admin123
             </div>

             <div class="login-footer">
                 &copy; 2025 Aplikasi Kasir UMKM
             </div>
         </div>
         <div class="coffee-cup">☕</div>
     </div>

     <script>
         // Fokus ke input username saat halaman dimuat
         document.addEventListener('DOMContentLoaded', function() {
             document.getElementById('username').focus();
         });
     </script>
 </body>

 </html>