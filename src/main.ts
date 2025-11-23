import "bootstrap/dist/css/bootstrap.min.css";
import { Tooltip } from "bootstrap";
import * as d3 from "d3";
import { Chart } from "chart.js/auto";

type CaseSnapshot = {
  label: string;
  value: number;
};

type ProductivityPoint = {
  label: string;
  value: number;
};

const initialize = () => {
  enableTooltips();
  renderCasesChart();
  renderProductivitySparkline();
};

const enableTooltips = () => {
  const triggerElements = Array.from(
    document.querySelectorAll<HTMLElement>("[data-bs-toggle='tooltip']")
  );

  triggerElements.forEach((el) => {
    const existing = Tooltip.getInstance(el);
    if (existing) {
      existing.dispose();
    }
    new Tooltip(el);
  });
};

const renderCasesChart = () => {
  const canvas = document.getElementById("casesChart") as
    | HTMLCanvasElement
    | null;
  if (!canvas || canvas.dataset.chartInitialized === "true") {
    return;
  }

  const caseData: CaseSnapshot[] = [
    { label: "Inicio", value: 3 },
    { label: "Documentación", value: 4 },
    { label: "Revisión", value: 2 },
    { label: "Aprobación", value: 2 },
    { label: "Finalizado", value: 1 }
  ];

  new Chart(canvas, {
    type: "doughnut",
    data: {
      labels: caseData.map((item) => item.label),
      datasets: [
        {
          label: "Casos",
          data: caseData.map((item) => item.value),
          backgroundColor: [
            "rgba(31, 94, 255, 0.9)",
            "rgba(31, 94, 255, 0.7)",
            "rgba(0, 168, 132, 0.85)",
            "rgba(0, 168, 132, 0.55)",
            "rgba(14, 165, 233, 0.6)"
          ],
          borderWidth: 0
        }
      ]
    },
    options: {
      responsive: true,
      cutout: "70%",
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            usePointStyle: true,
            color: "#475569"
          }
        }
      }
    }
  });

  canvas.dataset.chartInitialized = "true";
};

const renderProductivitySparkline = () => {
  const svgElement = document.getElementById(
    "productivitySparkline"
  ) as SVGSVGElement | null;
  if (!svgElement || svgElement.getAttribute("data-rendered") === "true") {
    return;
  }

  const data: ProductivityPoint[] = [
    { label: "Lun", value: 4 },
    { label: "Mar", value: 5 },
    { label: "Mié", value: 6 },
    { label: "Jue", value: 4 },
    { label: "Vie", value: 7 },
    { label: "Sáb", value: 3 },
    { label: "Dom", value: 4 }
  ];

  const width = 320;
  const height = 140;
  const margin = { top: 10, right: 10, bottom: 24, left: 10 };

  const svg = d3
    .select(svgElement)
    .attr("viewBox", `0 0 ${width} ${height}`)
    .classed("sparkline", true);

  const x = d3
    .scalePoint()
    .domain(data.map((d) => d.label))
    .range([margin.left, width - margin.right]);

  const y = d3
    .scaleLinear()
    .domain([0, d3.max(data, (d) => d.value)!])
    .nice()
    .range([height - margin.bottom, margin.top]);

  const area = d3
    .area<ProductivityPoint>()
    .x((d) => x(d.label) ?? 0)
    .y0(() => height - margin.bottom)
    .y1((d) => y(d.value))
    .curve(d3.curveCatmullRom.alpha(0.7));

  const line = d3
    .line<ProductivityPoint>()
    .x((d) => x(d.label) ?? 0)
    .y((d) => y(d.value))
    .curve(d3.curveCatmullRom.alpha(0.7));

  const gradientId = "sparklineGradient";
  const defs = svg.append("defs");

  const gradient = defs
    .append("linearGradient")
    .attr("id", gradientId)
    .attr("x1", "0%")
    .attr("y1", "0%")
    .attr("x2", "0%")
    .attr("y2", "100%");

  gradient
    .append("stop")
    .attr("offset", "0%")
    .attr("stop-color", "rgba(31, 94, 255, 0.35)");
  gradient
    .append("stop")
    .attr("offset", "100%")
    .attr("stop-color", "rgba(31, 94, 255, 0)");

  svg
    .append("path")
    .datum(data)
    .attr("fill", `url(#${gradientId})`)
    .attr("d", area);

  svg
    .append("path")
    .datum(data)
    .attr("fill", "none")
    .attr("stroke", "var(--brand)")
    .attr("stroke-width", 3)
    .attr("d", line);

  svg
    .selectAll("circle.spark-point")
    .data(data)
    .enter()
    .append("circle")
    .attr("class", "spark-point")
    .attr("cx", (d) => x(d.label) ?? 0)
    .attr("cy", (d) => y(d.value))
    .attr("r", 4)
    .attr("fill", "#FFFFFF")
    .attr("stroke", "var(--brand)")
    .attr("stroke-width", 2);

  svg
    .selectAll("text.spark-label")
    .data(data)
    .enter()
    .append("text")
    .attr("class", "spark-label")
    .attr("x", (d) => x(d.label) ?? 0)
    .attr("y", height - 6)
    .attr("text-anchor", "middle")
    .attr("fill", "var(--ink-3)")
    .attr("font-size", 10)
    .text((d) => d.label);

  svgElement.setAttribute("data-rendered", "true");
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialize);
} else {
  initialize();
}
