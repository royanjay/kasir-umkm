// ==========================================
// DASHBOARD FUNCTIONS
// ==========================================

let dashboardData = {
  sales: [],
  products: [],
  customers: [],
};

let salesChart;

// ==========================================
// LOAD DASHBOARD DATA
// ==========================================
async function loadDashboardData() {
  try {
    await Promise.all([
      loadDashboardStats(),
      loadRecentTransactions(),
      loadSalesChart(),
    ]);
  } catch (error) {
    console.error("Error loading dashboard:", error);
  }
}

// ==========================================
// LOAD STATS
// ==========================================
async function loadDashboardStats() {
  try {
    // Get today's sales
    const salesResponse = await fetch(`${API_URL}?action=get_sales`);
    const salesResult = await salesResponse.json();

    if (salesResult.status === 200) {
      const today = new Date().toISOString().split("T")[0];
      const todaySales = salesResult.data.filter((sale) => {
        const saleDate = new Date(sale.tanggal_penjualan)
          .toISOString()
          .split("T")[0];
        return saleDate === today && sale.status === "selesai";
      });

      const todayRevenue = todaySales.reduce(
        (sum, sale) => sum + parseFloat(sale.total_harga),
        0
      );
      const transactionCount = todaySales.length;

      document.getElementById("revenueToday").textContent =
        "Rp " + formatNumber(todayRevenue);
      document.getElementById("transactionCount").textContent =
        transactionCount;
    }

    // Get products count
    const productsResponse = await fetch(`${API_URL}?action=get_all_products`);
    const productsResult = await productsResponse.json();

    if (productsResult.status === 200) {
      document.getElementById("productCount").textContent =
        productsResult.data.length;
    }

    // Get customers count
    const customersResponse = await fetch(`${API_URL}?action=get_customers`);
    const customersResult = await customersResponse.json();

    if (customersResult.status === 200) {
      document.getElementById("customerCount").textContent =
        customersResult.data.length;
    }
  } catch (error) {
    console.error("Error loading stats:", error);
  }
}

// ==========================================
// LOAD RECENT TRANSACTIONS
// ==========================================
async function loadRecentTransactions() {
  try {
    const response = await fetch(`${API_URL}?action=get_sales`);
    const result = await response.json();

    if (result.status === 200) {
      const today = new Date().toISOString().split("T")[0];
      const todayTransactions = result.data
        .filter((sale) => {
          const saleDate = new Date(sale.tanggal_penjualan)
            .toISOString()
            .split("T")[0];
          return saleDate === today;
        })
        .slice(0, 5); // Get last 5 transactions

      renderRecentTransactions(todayTransactions);
    }
  } catch (error) {
    console.error("Error loading recent transactions:", error);
  }
}

function renderRecentTransactions(transactions) {
  const container = document.getElementById("recentTransactionsList");

  if (!transactions || transactions.length === 0) {
    container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon"><i class="bi bi-graph-up"></i></div>
                <p class="empty-text">Belum ada transaksi hari ini</p>
            </div>
        `;
    return;
  }

  container.innerHTML = transactions
    .map(
      (sale) => `
        <div class="transaction-item">
            <div class="transaction-icon">
                <i class="bi bi-receipt" style="font-size: 1.5rem;"></i>
            </div>
            <div class="transaction-details">
                <div class="transaction-header">
                    <span class="transaction-id">#${sale.id_penjualan}</span>
                    <span class="transaction-time">${formatTime(
                      sale.tanggal_penjualan
                    )}</span>
                </div>
                <div class="transaction-customer">${
                  sale.nama_pelanggan || "Pelanggan Umum"
                }</div>
                <div class="transaction-amount">Rp ${formatNumber(
                  sale.total_harga
                )}</div>
            </div>
            <button class="transaction-action" onclick="printReceipt(${
              sale.id_penjualan
            })" title="Cetak Nota">
                <i class="bi bi-printer"></i>
            </button>
        </div>
    `
    )
    .join("");
}

// Update time and date display
function updateDateTime() {
  const now = new Date();
  const dateElement = document.getElementById("currentDate");
  const timeElement = document.getElementById("currentTime");

  if (dateElement) {
    dateElement.textContent = now.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  if (timeElement) {
    timeElement.textContent = now.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }
}

// Start clock
setInterval(updateDateTime, 1000);
updateDateTime();

// ==========================================
// LOAD SALES CHART
// ==========================================
async function loadSalesChart() {
  try {
    const response = await fetch(`${API_URL}?action=get_sales`);
    const result = await response.json();

    if (result.status === 200) {
      const salesData = result.data;

      // Get last 7 days
      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        last7Days.push(date.toISOString().split("T")[0]);
      }

      // Calculate daily sales
      const dailySales = last7Days.map((date) => {
        const daySales = salesData.filter((sale) => {
          const saleDate = new Date(sale.tanggal_penjualan)
            .toISOString()
            .split("T")[0];
          return saleDate === date && sale.status === "selesai";
        });

        return daySales.reduce(
          (sum, sale) => sum + parseFloat(sale.total_harga),
          0
        );
      });

      // Format labels for display
      const formattedLabels = last7Days.map((date) => {
        const d = new Date(date);
        return d.toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
        });
      });

      renderChart(formattedLabels, dailySales);
    }
  } catch (error) {
    console.error("Error loading chart:", error);
  }
}

// Palet warna kopi
const coffeeColors = [
  "rgba(141, 110, 99, 0.8)", // Coklat medium
  "rgba(121, 85, 72, 0.8)", // Coklat medium gelap
  "rgba(109, 76, 65, 0.8)", // Coklat gelap
  "rgba(93, 64, 55, 0.8)", // Coklat sangat gelap
  "rgba(62, 39, 35, 0.8)", // Coklat ekstra gelap
  "rgba(188, 170, 164, 0.8)", // Coklat muda
  "rgba(215, 204, 200, 0.8)", // Coklat sangat muda
];

function renderChart(labels, data) {
  const ctx = document.getElementById("salesChart").getContext("2d");

  // Hapus chart yang sudah ada
  if (salesChart) {
    salesChart.destroy();
  }

  // Buat chart baru dengan tema kopi
  salesChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Penjualan",
          data: data,
          backgroundColor: coffeeColors,
          borderColor: coffeeColors.map((color) => color.replace("0.8", "1")),
          borderWidth: 1,
          borderRadius: 8,
          borderSkipped: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: "rgba(93, 64, 55, 0.8)",
          titleColor: "#fff",
          bodyColor: "#fff",
          borderColor: "#8d6e63",
          borderWidth: 1,
          padding: 12,
          displayColors: false,
          callbacks: {
            label: function (context) {
              return (
                "Penjualan: Rp " + context.parsed.y.toLocaleString("id-ID")
              );
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: "rgba(141, 110, 99, 0.1)",
            drawBorder: false,
          },
          ticks: {
            color: "#5d4037",
            font: {
              family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
            },
            callback: function (value) {
              return "Rp " + value.toLocaleString("id-ID");
            },
          },
        },
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: "#5d4037",
            font: {
              family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
            },
          },
        },
      },
      animation: {
        duration: 1000,
        easing: "easeOutQuart",
      },
    },
  });
}

// ==========================================
// SALES HISTORY
// ==========================================
async function loadSalesHistory() {
  try {
    const response = await fetch(`${API_URL}?action=get_sales`);
    const result = await response.json();

    if (result.status === 200) {
      renderSalesHistory(result.data);
    }
  } catch (error) {
    console.error("Error loading sales history:", error);
  }
}

function renderSalesHistory(sales) {
  const tbody = document.getElementById("salesHistoryBody");

  if (!sales || sales.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="5" class="text-center">Belum ada transaksi</td></tr>';
    return;
  }

  tbody.innerHTML = sales
    .map(
      (sale) => `
        <tr>
            <td>#${sale.id_penjualan}</td>
            <td>${formatDateTime(sale.tanggal_penjualan)}</td>
            <td>${sale.nama_pelanggan || "Pelanggan Umum"}</td>
            <td>Rp ${formatNumber(sale.total_harga)}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="printReceipt(${
                  sale.id_penjualan
                })">
                    <i class="bi bi-printer"></i> Detail
                </button>
            </td>
        </tr>
    `
    )
    .join("");
}

function filterByDate() {
  const filterDate = document.getElementById("filterDate").value;
  // Implementation for date filtering
  loadSalesHistory();
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================
function formatTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ==========================================
// CHART TYPE SWITCHING
// ==========================================
function switchChartType(type) {
  if (!salesChart) return;

  // Update chart type
  salesChart.config.type = type;

  // Adjust options based on chart type
  if (type === "line") {
    salesChart.config.data.datasets[0].backgroundColor =
      "rgba(141, 110, 99, 0.2)";
    salesChart.config.data.datasets[0].borderColor = "rgba(49, 39, 36, 1)";
    salesChart.config.data.datasets[0].borderWidth = 2;
    salesChart.config.data.datasets[0].tension = 0.4;
    salesChart.config.data.datasets[0].fill = true;
    salesChart.config.data.datasets[0].pointBackgroundColor =
      "rgba(93, 64, 55, 1)";
    salesChart.config.data.datasets[0].pointBorderColor = "#fff";
    salesChart.config.data.datasets[0].pointBorderWidth = 2;
    salesChart.config.data.datasets[0].pointRadius = 5;
    salesChart.config.data.datasets[0].pointHoverRadius = 7;
  } else if (type === "pie" || type === "doughnut") {
    salesChart.config.options.scales.x.display = false;
    salesChart.config.options.scales.y.display = false;
    salesChart.config.options.plugins.legend.display = true;
    salesChart.config.options.plugins.legend.position = "bottom";
    salesChart.config.data.datasets[0].backgroundColor = coffeeColors;
    salesChart.config.data.datasets[0].borderColor = coffeeColors.map((color) =>
      color.replace("0.8", "1")
    );
  } else {
    // For bar chart
    salesChart.config.options.scales.x.display = true;
    salesChart.config.options.scales.y.display = true;
    salesChart.config.options.plugins.legend.display = false;
    salesChart.config.data.datasets[0].backgroundColor = coffeeColors;
    salesChart.config.data.datasets[0].borderColor = coffeeColors.map((color) =>
      color.replace("0.8", "1")
    );
  }

  salesChart.update();
}

// ==========================================
// EVENT LISTENERS
// ==========================================
document.addEventListener("DOMContentLoaded", function () {
  // Load dashboard data
  loadDashboardData();

  // Chart type switcher
  document.getElementById("btnBarChart").addEventListener("click", function () {
    switchChartType("bar");
    updateActiveButton(this);
  });

  document
    .getElementById("btnLineChart")
    .addEventListener("click", function () {
      switchChartType("line");
      updateActiveButton(this);
    });

  document.getElementById("btnPieChart").addEventListener("click", function () {
    switchChartType("pie");
    updateActiveButton(this);
  });

  document
    .getElementById("btnDoughnutChart")
    .addEventListener("click", function () {
      switchChartType("doughnut");
      updateActiveButton(this);
    });

  document
    .getElementById("btnAreaChart")
    .addEventListener("click", function () {
      switchChartType("line");
      salesChart.config.data.datasets[0].fill = true;
      salesChart.update();
      updateActiveButton(this);
    });

  // Period filter
  document
    .getElementById("periodFilter")
    .addEventListener("change", function () {
      loadSalesChart();
    });

  // Product filter
  document
    .getElementById("productFilter")
    .addEventListener("change", function () {
      loadSalesChart();
    });
});

function updateActiveButton(activeButton) {
  // Remove active class from all buttons
  document.querySelectorAll(".chart-controls button").forEach((btn) => {
    btn.classList.remove("active");
  });

  // Add active class to clicked button
  activeButton.classList.add("active");
}

// Make functions globally accessible
window.loadDashboardData = loadDashboardData;
window.loadSalesHistory = loadSalesHistory;
window.filterByDate = filterByDate;
window.switchChartType = switchChartType;
