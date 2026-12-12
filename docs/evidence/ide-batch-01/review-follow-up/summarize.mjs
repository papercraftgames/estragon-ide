import fs from "node:fs";
function metric(samples) {
    const sorted = samples.sort((a,b)=>a-b);
    if (!sorted.length) return "-";
    return [0.5,0.95,1].map(p => sorted[Math.ceil(p*sorted.length)-1].toFixed(1)).join("/");
}
for (const path of process.argv.slice(2)) {
    const data = fs.readFileSync(path,"utf8");
    console.log(path.split("/").at(-1));
    const trials = [...data.matchAll(/^TRIAL .+$/gm)].map(([line]) =>
        Object.fromEntries([...line.matchAll(/(\w+)=(\d+)/g)].map(([,key,value]) => [key, Number(value)])));
    for (const files of [1,31]) {
        const warm = trials.filter(trial => trial.files === files && trial.n !== 0);
        const cold = trials.find(trial => trial.files === files && trial.n === 0);
        const latency = (group, start, end) => group.filter(x=>x[start]>0&&x[end]>=x[start]).map(x=>(x[end]-x[start])/1000);
        const pairs = [["injection", "key"], ["key","text"], ["key","drawn"], ["options","drawn"],
                       ["return","edit"],["edit","edit_drawn"],["return","edit_drawn"]];
        const count = warm.filter(x=>x.key>0&&x.drawn>0).length;
        const accepted = warm.filter(x=>x.return>0&&x.edit_drawn>0).length;
        if (warm.length || cold) {
            console.log(files, "files", count+"/"+warm.length, "warm",accepted+" accepted", "cold ms", cold && latency([cold],"key","drawn")[0]);
            for (const [start,end] of pairs) console.log(" ",start+"→"+end,metric(latency(warm,start,end)));
        }
    }
    console.log((data.match(/^(?:MARK |LOGO |FIRST |SETUP |PICK |NAV |PREVIEW |WELCOME ).+$/gm)||[]).join("\n"));
}
