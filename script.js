// Particle Background Logic
      const canvas = document.getElementById("particle-canvas");
      const ctx = canvas.getContext("2d");
      let particles = [];

      function initCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }

      class Particle {
        constructor() {
          this.x = Math.random() * canvas.width;
          this.y = Math.random() * canvas.height;
          this.size = Math.random() * 2;
          this.speed = Math.random() * 0.5;
        }
        update() {
          this.y -= this.speed;
          if (this.y < 0) this.y = canvas.height;
        }
        draw() {
          ctx.fillStyle = "rgba(37, 99, 235, 0.3)";
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (let i = 0; i < 100; i++) particles.push(new Particle());

      function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach((p) => {
          p.update();
          p.draw();
        });
        requestAnimationFrame(animate);
      }

      window.addEventListener("resize", initCanvas);
      initCanvas();
      animate();

      // Refactored Diagnostic Logic
      // Refactored Diagnostic Logic with "All Brands"
      async function runDiagnostic() {
        const code = document
          .getElementById("obdCode")
          .value.trim()
          .toUpperCase();
        const brand = document.getElementById("carBrand").value;
        const panel = document.getElementById("results-panel");
        const btn = document.querySelector(".scan-btn");

        if (!code) return alert("Please enter a code");

        btn.innerText = "SCANNING...";
        btn.style.opacity = "0.5";

        try {
          const response = await fetch("obd_codes.json");
          if (!response.ok)
            throw new Error("Could not load diagnostic database");
          const data = await response.json();

          // If user selects "All Brands", don't filter
          let filteredData = data;
          if (
            brand !== "All Brands" &&
            brand !== "Select Brand (Toyota, Honda, etc.)"
          ) {
            filteredData = data.filter((item) => item.brand === brand);
          }

          // Match the code
          const match = filteredData.find(
            (item) => item.code.toUpperCase() === code
          );

          setTimeout(() => {
            btn.innerText = "INITIALIZE SCAN";
            btn.style.opacity = "1";
            panel.style.display = "block";

            if (match) {
              // Determine color based on severity
              let color;
              switch ((match.severity || "").toLowerCase()) {
                case "low":
                  color = "#16a34a";
                  break;
                case "medium":
                  color = "#f59e0b";
                  break;
                case "critical":
                  color = "#ef4444";
                  break;
                default:
                  color = "#2563eb";
              }

              // Show results safely (fallback if fields missing)
              showResult(
                (match.severity || "UNKNOWN").toUpperCase(),
                match.title || "No Title",
                match.description ||
                  match.what_it_means ||
                  "No description available",
                match.drive_status || match.status || "DRIVE WITH CAUTION",
                match.estimated_cost || match.cost_range_ngn || "N/A",
                color
              );
            } else {
              // No match found
              showResult(
                "UNKNOWN",
                "Code Not Found",
                "The entered code does not exist for the selected brand or All Brands search.",
                "DRIVE WITH CAUTION",
                "N/A",
                "#2563eb"
              );
            }
          }, 1500);
        } catch (error) {
          console.error(error);
          btn.innerText = "INITIALIZE SCAN";
          btn.style.opacity = "1";
          panel.style.display = "block";

          showResult(
            "ERROR",
            "Database Load Failed",
            "Unable to retrieve OBD-II data. Please try again later.",
            "-",
            "-",
            "#2563eb"
          );
        }
      }

      // Show results in panel
      function showResult(sev, title, desc, status, cost, color) {
        const badge = document.getElementById("severity");
        badge.innerText = sev;
        badge.style.backgroundColor = color;

        document.getElementById("faultTitle").innerText = title;
        document.getElementById("faultDesc").innerText = desc;

        const drive = document.getElementById("driveStatus");
        drive.innerText = status;
        drive.style.color = color;

        document.getElementById("repairCost").innerText = cost;
      }