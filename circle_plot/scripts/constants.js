import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

export const width = 1200;
export const height = 1000;
export const colorRange = ["#FFFFFF", "#FFFFB3", "#E1E987", "#B8D15C", "#8BBA30", "#59A300", "#008C00", "#007400", "#005800", "#003D00", "#002600"]
export const colorDomain = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
export const color = d3.scaleLinear()
        .domain(colorDomain)
        .range(colorRange);