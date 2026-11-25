//function for lengths if sorted by place in genome
export function unsorted(starts, ends, genomes) {
    var oneLengths = [];

    oneLengths.push(Number(starts[0])); //initial white space

    for (let i = 0; i < starts.length - 1; i++) {
        oneLengths.push(ends[i] - starts[i]); //colored space
        oneLengths.push(starts[i + 1] - ends[i]); //white space
    }

    oneLengths.push(ends[starts.length - 1] - starts[starts.length - 1]); //final colored space

    var lengths = [];

    for (let i = 0; i < genomes; i++) {
        lengths.push(oneLengths);
    }

    return lengths;
}

//function for lengths if sorted by percent identity
export function sorted(data, identities, starts, ends, genomes) {
    var lengths = [];
    var refLengthWhite = Number(starts[0]); //initial white space
    var refLengthBlack = 0;

    for (let i = 0; i < starts.length - 1; i++) {
        refLengthBlack += ends[i] - starts[i]; //colored space
        refLengthWhite += starts[i + 1] - ends[i]; //white space
    }

    refLengthBlack += ends[starts.length - 1] - starts[starts.length - 1]; //final colored space
    var refLengths = [refLengthBlack, refLengthWhite];
    lengths[0] = refLengths;

    //now for the sorted lengths of the other genomes!
    for (let i = 1; i < genomes; i++) {
        let thisLengths = [];
        let whiteLength = refLengthWhite; //will never have white space less than reference

        //have to combine to preserve the lengths of each gene
        let both = identities[i - 1].map((identity, j) => ({
            identity: identity,
            length: ends[j] - starts[j]
        }))

        both.sort((a, b) => {
            if (a.identity === '') return 1; // move empty strings to the end
            if (b.identity === '') return -1; 
            return b.identity - a.identity; // sort descending
        })

        for (let j = 0; j < both.length; j++) {
            if (both[j].identity === '') {
                whiteLength += both[j].length; //adds to the total whiteLength w/ no identity
            }
            else {
                thisLengths.push(both[j].length);
            }
            
            identities[i - 1][j] = both[j].identity; //identities array updated to be sorted
        }

        thisLengths.push(whiteLength); //add the white space to the end
        lengths[i] = thisLengths;
    }

    return [lengths, identities];
}