var fileData;
var header;
var stats = []
const table = document.getElementById("tablebody");

export default function makeTable(newFileData, newHeader) {
    fileData = newFileData; //reset all globals
    header = newHeader;
    stats = [];
    table.innerHTML = "";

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
        const newData = table.insertRow(-1);
        const name = newData.insertCell(0);
        const count = newData.insertCell(1);
        const av = newData.insertCell(2);

        name.textContent = header[i];
        count.textContent = stats[i][0];
        av.textContent = stats[i][1];
    }
}