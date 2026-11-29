import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import {width, height, colorRange, colorDomain} from "./constants.js";
import {sorted, unsorted} from "./lengths.js";

/* Thing that would make sorting + etc. a lot faster: keep all of the data as global variables here
*  and only reset it on file upload, while having the actual chart handling be separate from the
*  data handling. 
*/

//ref genome data
var starts = []; //array to hold where each protein starts
var ends = []; //array to hold where each protein ends
//all genome data - 2D arrays
var identities = []; //% identity for each protein per comp genome
var colorMap = []; //array to hold colors for each protein
var arcsArray = []; //array to hold the arcs to draw portions of
//other necessary variables to keep track of
var header;
var minIdentity;
var maxIdentity;
var savedOptions = {}; //so that options save for re-drawing with the table

//handles file data, then draws chart
export function makeChart(data, newHeader, options={}) {
    delete savedOptions.order;

    savedOptions = {
        ...savedOptions,
        ...options //merges options with the previously saved options (if it exists)
    }
    
    const { //save options again! note - won't save defaults if not specified
        sort = false,
        cutoff = 0,
        type = "arc"
    } = savedOptions;

    //reference genome data
    starts = [];
    ends = [];
    //all genome data - 2D arrays
    identities = [];
    colorMap = [];
    arcsArray = [];
    header = newHeader;

    for (let i = 0; i < header.length; i++) {
        if (i != 0) {
            identities.push([]); //not needed for reference
        }
        colorMap.push([]);
        arcsArray.push([]);
    }

    data.map(d => {
        starts.push(d["ref_genome_start"]);
        ends.push(d["ref_genome_end"]);
        for (let i = 1; i < header.length; i++) {
            let identity = d[`comp_genome_${i}_percent_identity`];
            identities[i - 1].push(identity);
        }
    });
    //console.log(identities);

    //change color domain to fit within the bounds of the data
    //flat: concatenates all subarrays, filter: removes empties
    minIdentity = d3.min(identities.flat().filter(d => d !== ''));
    maxIdentity = d3.max(identities.flat().filter(d => d !== ''));
    //TODO: fix if the rounding causes one number to be equal to the next number
    //adds new numbers to the color domain
    for (let i = 1; i < colorDomain.length; i++) {
        let domainPos = Number(minIdentity) + Number(maxIdentity - minIdentity) * Number((i - 1) / (colorDomain.length - 2));
        domainPos = Math.round(domainPos * 100) / 100; //round to 2 decimal places
        colorDomain[i] = domainPos; //note for later: modifying this could cause errors if i wanted to use colorDomain for some other function
    }

    drawChart(options);
}

function drawPie(svg, header, arcsArray, lengths, colorMap) {
    //puts pie chart in center of svg
    const g = svg.append("g").attr("transform", `translate(${500}, ${500})`);

    const pie = d3.pie().sort(null)

    for (let i = 0; i < header.length; i++) {
        arcsArray[i] = d3.arc()
            .innerRadius(400 - 25 * (i + 1))
            .outerRadius(400 - 25 * i);
    }

    //creates arcs for each bacteria
    for (let i = 0; i < header.length; i++) {
        const newRing = g.append("g");
        const arcs = pie(lengths[i]);

        newRing.selectAll("path")
            .data(arcs)
            .join("path")
            .attr("d", arcsArray[i])
            .attr("fill", (d, j) => colorMap[i][j])
            .attr("stroke", (d, j) => colorMap[i][j])
            .attr("stroke-width", 1);
    }
}

function drawStack(svg, header, lengths, colorMap) {
    for (let i = 0; i < header.length; i++) {
        let totalLength = Math.sumPrecise(lengths[i]);
        let ratio = 900/totalLength;
        let runningTotal = 0;

        for (let j = 0; j < lengths[i].length; j++) {
            svg.append("rect")
                .attr("x", runningTotal)
                .attr("y", 200 + 25 * i)
                .attr("width", lengths[i][j] * ratio)
                .attr("height", 25)
                .attr("fill", colorMap[i][j])
                .attr("stroke", colorMap[i][j])
                .attr("stroke-width", 1);

            runningTotal += lengths[i][j] * ratio;
        }
    }
}

//just draws the chart, doesn't do any operations on the file
export function drawChart(options={}) {
    savedOptions = {
        ...savedOptions,
        ...options //merges options with the previously saved options (if it exists)
    }
    
    const { //save options again! note - won't save defaults if not specified
        sort = false,
        cutoff = 0,
        type = "arc",
        order = header //adding this to drawChart because order should always be default anyways when making chart
    } = savedOptions;

    console.log("header: ", header);
    console.log("identities: ", identities);
    //table has been sorted, change order of data
    if (order !== header) {
        var reorder = Array(header.length).fill(-1); //mapping to reorder each 2D array and the header

        for (let i = 0; i < header.length; i++) {
            for (let j = 0; j < order.length; j++) {
                if (header[i] === order[j]) {
                    reorder[j] = i; //position in original array
                }
            }
        }

        //function to reorder an array with the new order  
        function changeOrder(array) {
            const copy = [...array];
            for (let i = 0; i < array.length; i++) {
                array[i] = copy[reorder[i]]; //sets position to whatever the order should be
            }
        }

        //now reorder the identities array and header
        changeOrder(header);
        identities.unshift([]); //needs to be correct length for changeOrder to work
        changeOrder(identities);
        identities.shift();
    }
    console.log("header 2: ", header);
    console.log("identities 2: ", identities);
    
    // Create the SVG container.
    const svg = d3.create("svg")
        .attr("width", width)
        .attr("height", height)
        .attr("id", "chart");

    //once domain is created, can remove identities below cutoff
    var tempIdentities = structuredClone(identities);
    if (cutoff > minIdentity) {
        for (let i = 0; i < identities.length; i++) {
            for (let j = 0; j < identities[i].length; j++) {
                if (identities[i][j] !== '' && Number(identities[i][j]) < cutoff) {
                    tempIdentities[i][j] = '';
                }
            }
        }
    }

    //create legend for the color domain
    svg.append("text")
        .attr("x", 100)
        .attr("y", 20 + 30)
        .attr("text-anchor", "left")
        .attr("fill", "black")
        .text("Percent Identity: ");

    //legend boxes
    for (let i = 0; i < colorDomain.length; i++) {
        svg.append("rect")
            .attr("x", 225 + i * 50)
            .attr("y", 20)
            .attr("width", 50)
            .attr("height", 50)
            .attr("fill", colorRange[i]);
        
        svg.append("text")
            .attr("x", 225 + i * 50 + 25)
            .attr("y", 20 + 30)
            .attr("text-anchor", "middle")
            .attr("fill", i < 4 ? "black" : "white")
            .text(colorDomain[i]);
    }
    svg.append("rect")
        .attr("x", 225)
        .attr("y", 20)
        .attr("width", 50 * colorDomain.length)
        .attr("height", 50)
        .attr("stroke", "black")
        .attr("stroke-width", 2)
        .attr("fill", "none");

    var lengths = [];

    if (sort === false) {
        lengths = unsorted(starts, ends, header.length);
    } else {
        [lengths, tempIdentities] = sorted(tempIdentities, starts, ends, header.length);
    }

    var color = d3.scaleLinear()
        .domain(colorDomain)
        .range(colorRange);

    //reset colorMap
    colorMap = [];
    for (let i = 0; i < header.length; i++) {
        colorMap.push([]);
    }

    //can now determine colors corresponding to sequence identity
    for (let i = 0; i < header.length; i++) {
        for (let j = 0; j < lengths[i].length; j++) {
            if (!sort && j % 2 === 0) { //if sorted by genome, every other length is white
                colorMap[i].push("white");
            } else {
                if (i === 0) {
                    if (sort) {
                        if (j === 0) {
                            colorMap[i].push("black"); //only two segments, the coding genes and everything else
                        } else {
                            colorMap[i].push("white");
                        }
                    } else {
                        colorMap[i].push("black"); //always 100% for reference
                    }
                } else {
                    let k = 0; 

                    if (!sort) {
                        k = Math.floor(j / 2); //index for the identities skips every other length (white space)
                    } else {
                        k = j //index puts white space at the end
                    }

                    //have to color according to scale (and always white if 0% sequence identity)
                    if (tempIdentities[i - 1][k] === '') {
                        colorMap[i].push("white");
                    } else {
                        let identity = tempIdentities[i - 1][k];
                        colorMap[i].push(color(identity));
                    }
                }
            }
        }
    }
    
    type === "arc" ? drawPie(svg, header, arcsArray, lengths, colorMap) : drawStack(svg, header, lengths, colorMap);
    

    // Append the SVG element.
    scriptcontainer.append(svg.node());
}