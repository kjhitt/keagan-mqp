import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import {drawChart} from "./chart.js";

var fileData;
var header;
var stats = [];
const table = document.getElementById("table");
const tableBody = document.getElementById("tablebody");

export function makeTable(newFileData, newHeader) {
    fileData = newFileData; //reset all globals
    header = newHeader;
    stats = [];
    table.querySelectorAll('th').forEach(th => {
        //remove the little indicator arrow
        if (th.dataset.order && th.dataset.order !== 'orig') {
            th.textContent = th.textContent.slice(0, th.textContent.length - 2);
        }
        delete th.dataset.order;
    });
    tableBody.innerHTML = "";
    delete tableBody.dataset.originalOrder;

    for (let i = 0; i < header.length; i++) {
        stats.push([]); //2D array with # of columns same as # of genomes
    }

    //get stats from the file data
    fileData.map(d => {
        stats[0].push(1);
        for (let i = 1; i < header.length; i++) {
            let identity = d[`comp_genome_${i}_percent_identity`];
            stats[i].push(identity);
        }
    });

    //calculate stats for the table
    for (let i = 0; i < stats.length; i++) {
        let totalID = 0;
        let totalCount = 0;

        for (let j = 0; j < stats[i].length; j++) {
            if (stats[i][j] !== '') {
                totalID += Number(stats[i][j]);
                totalCount++;
            }
        }

        stats[i] = [totalCount, Math.round(totalID/totalCount * 1000)/1000]
    }

    //append stats to table
    for (let i = 0; i < stats.length; i++) {
        const newData = tableBody.insertRow(-1);
        const name = newData.insertCell(0);
        const count = newData.insertCell(1);
        const av = newData.insertCell(2);

        name.textContent = header[i];
        count.textContent = stats[i][0];
        av.textContent = stats[i][1];
    }
}

export function sortTable() {
    document.querySelectorAll('#table th').forEach((header, columnIndex) => {
        //add a click to sort on each header
        header.addEventListener('click', () => {
            const rows = Array.from(tableBody.querySelectorAll('tr'));

            //saves the original order of the dataset
            if (!tableBody.dataset.originalOrder) {
                rows.forEach((row, index) => {
                    row.dataset.original = index;
                });
                tableBody.dataset.originalOrder = true;
            }

            let newOrder;
            // check if ascending already and toggle other way
            if (header.dataset.order === 'asc') {
                newOrder = 'desc';
            } else if (header.dataset.order === 'desc') {
                newOrder = 'orig';
            } else {
                newOrder = 'asc';
            }
            
            // make each other header un-sorted
            table.querySelectorAll('th').forEach(th => {
                //remove the little indicator arrow
                if (th.dataset.order && th.dataset.order !== 'orig') {
                    th.textContent = th.textContent.slice(0, th.textContent.length - 2);
                }
                delete th.dataset.order;
            });

            header.dataset.order = newOrder;
            console.log(header.dataset.order);
            if (header.dataset.order === 'asc') {
                header.textContent += ' ↑'
            } else if (header.dataset.order === 'desc') {
                header.textContent += ' ↓'
            }

            const firstRow = rows.shift(); //don't want to sort first row - reference genome

            //now sort the rows by the header if not original order
            if (header.dataset.order !== 'orig') {
                rows.sort((rowA, rowB) => {
                    const cellA = rowA.children[columnIndex].textContent.trim();
                    const cellB = rowB.children[columnIndex].textContent.trim();

                    //sort by number if one of the number columns
                    const numA = Number(cellA);
                    const numB = Number(cellB);

                    //sorts from smallest to largest if ascending, otherwise descending
                    if (!isNaN(numA) && !isNaN(numB)) {
                        return header.dataset.order === 'asc' ? numA - numB : numB - numA;
                    }

                    //if not numbers, then sort alphabetically (same ascending stuff)
                    return header.dataset.order === 'asc' 
                        ? cellA.localeCompare(cellB, undefined, { numeric: true }) 
                        : cellB.localeCompare(cellA, undefined, { numeric: true });
                });
            }
            //get back to the original uploaded order
            else {
                rows.sort((rowA, rowB) => {
                    return Number(rowA.dataset.original) - Number(rowB.dataset.original);
                })
            }

            rows.unshift(firstRow) //now put the first row back in

            //give those rows back
            tableBody.append(...rows);

            const newHeader = rows.map(row => row.cells[0].textContent); //new header order

            d3.select('#chart').remove();
            drawChart({order: newHeader});
        });
    });
}