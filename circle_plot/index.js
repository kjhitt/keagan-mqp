import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import * as XLSX from "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/+esm";
import {makeChart, drawChart} from "./scripts/chart.js";
import {makeTable, sortTable} from "./scripts/table.js";

console.log("d3 version", d3.version); // test that d3 loaded

var header; //perhaps not the best to make header global, but currently think it will work
//defining custom color range - can change depending on input
var fileData; //global variable for all file data
var toSort = false; //global variable for sorted
var cutoff = 0; //global variable for filter
var chart = false; //global variable for chart (false: pie, true: line)

function handleFileUpload(e) {
    var file = e.target.files[0];
    var reader = new FileReader();

    reader.onload = function(e) {
        const sheet = XLSX.read(e.target.result, {
            type: "array"
        }); //can't convert xls to sheets easily without using this XLSX thing
        
        const worksheet = sheet.Sheets[sheet.SheetNames[0]];

        const lines = XLSX.utils.sheet_to_json(worksheet, {
            header: 1,
            defval: ""
        }); //converts to lines

        const tempHeader = lines[0];
        header = []; 

        for (let i = 0; i < tempHeader.length; i++) {
            if (tempHeader[i].length > 0) {
                //adds only the organism names to the header
                header.push(tempHeader[i]);
            }
        }

        //now gets the data for the rest of the worksheet (starting from range 1 - second row)
        fileData = XLSX.utils.sheet_to_json(worksheet, {
            range: 1,
            defval: ""
        });

        d3.select('#chart').remove();
        makeChart(fileData, header, {sort: toSort, cutoff: cutoff, type: chart ? "stack" : "arc"}); //makes the chart after removing old one
        makeTable(fileData, header);

        document.getElementById('sortCheckbox').hidden = false; //make checkbox visible after chart exists
        document.getElementById('sortLabel').hidden = false;
        document.getElementById('cutoffInput').hidden = false;
        document.getElementById('cutoffLabel').hidden = false;
        document.getElementById('chartInput').hidden = false;
        document.getElementById('chartLabel').hidden = false;
    };

    reader.readAsArrayBuffer(file);
}

function handleSort(e) {
    toSort = e.target.checked;
    
    d3.select('#chart').remove();
    drawChart({sort: toSort, cutoff: cutoff, type: chart ? "stack" : "arc"});
}

function handleCutoff(e) {
    cutoff = Number(e.target.value);

    d3.select('#chart').remove();
    drawChart({sort: toSort, cutoff: cutoff, type: chart ? "stack" : "arc"});
}

function handleChart(e) {
    chart = e.target.checked;

    d3.select('#chart').remove();
    drawChart({sort: toSort, cutoff: cutoff, type: chart ? "stack" : "arc"});
}

document.getElementById('fileInput').addEventListener('change', handleFileUpload);
document.getElementById('sortCheckbox').addEventListener('change', handleSort);
document.getElementById('cutoffInput').addEventListener('input', handleCutoff);
document.getElementById('chartInput').addEventListener('input', handleChart);
sortTable(); //makes table sortable