let colors = {
  fcfs: "red",
  sstf: "yellow",
  scan: "cyan",
  cscan: "lime",
  look: "orange",
  clook: "pink"
};

function getInput() {
  return {
    req: document.getElementById("requests").value.split(",").map(Number),
    head: parseInt(document.getElementById("head").value),
    size: parseInt(document.getElementById("diskSize").value),
    dir: document.getElementById("direction").value
  };
}

// ---------------- ALGORITHMS ----------------

function fcfs(req, head) {
  let order = [head, ...req];
  return calc(order);
}

function sstf(req, head) {
  let arr = [...req];
  let order = [head];

  while (arr.length) {
    let nearest = arr.reduce((a,b)=>
      Math.abs(b-head) < Math.abs(a-head) ? b : a
    );
    head = nearest;
    order.push(nearest);
    arr.splice(arr.indexOf(nearest),1);
  }
  return calc(order);
}

function scan(req, head, size, dir) {
  let left = req.filter(x=>x<head).sort((a,b)=>b-a);
  let right = req.filter(x=>x>=head).sort((a,b)=>a-b);

  let order = [head];
  if(dir==="right"){
    order = order.concat(right).concat([size-1]).concat(left);
  } else {
    order = order.concat(left).concat([0]).concat(right);
  }
  return calc(order);
}

function cscan(req, head, size) {
  let left = req.filter(x=>x<head).sort((a,b)=>a-b);
  let right = req.filter(x=>x>=head).sort((a,b)=>a-b);

  let order = [head].concat(right).concat([size-1,0]).concat(left);
  return calc(order);
}

function look(req, head, dir) {
  let left = req.filter(x=>x<head).sort((a,b)=>b-a);
  let right = req.filter(x=>x>=head).sort((a,b)=>a-b);

  let order = [head];
  if(dir==="right") order = order.concat(right).concat(left);
  else order = order.concat(left).concat(right);

  return calc(order);
}

function clook(req, head) {
  let left = req.filter(x=>x<head).sort((a,b)=>a-b);
  let right = req.filter(x=>x>=head).sort((a,b)=>a-b);

  let order = [head].concat(right).concat(left);
  return calc(order);
}

// ---------------- CALC ----------------

function calc(order) {
  let seek = 0;
  for(let i=1;i<order.length;i++){
    seek += Math.abs(order[i]-order[i-1]);
  }
  return {order, seekTime: seek};
}

// ---------------- UI ----------------

function draw(order, color) {
  let disk = document.getElementById("disk");
  let svg = document.getElementById("path");
  disk.innerHTML = "";
  svg.innerHTML = "";

  let max = parseInt(document.getElementById("diskSize").value);

  order.forEach((pos,i)=>{
    let d = document.createElement("div");
    d.className = "point";
    d.style.left = (pos/max*100)+"%";
    disk.appendChild(d);
  });

  let head = document.createElement("div");
  head.className = "head";
  disk.appendChild(head);

  animate(order, head, svg, max, color);
}

// animation
async function animate(order, headEl, svg, max, color){
  for(let i=0;i<order.length;i++){
    let x = order[i]/max*100;
    headEl.style.left = x+"%";

    if(i>0){
      let line = document.createElementNS("http://www.w3.org/2000/svg","line");
      line.setAttribute("x1", order[i-1]/max*100+"%");
      line.setAttribute("x2", x+"%");
      line.setAttribute("y1", 30);
      line.setAttribute("y2", 30);
      line.style.stroke = color;
      svg.appendChild(line);
    }

    await new Promise(r=>setTimeout(r,600));
  }
}

// run single
function runAlgo(type){
  let {req, head, size, dir} = getInput();
  let res;

  if(type==="fcfs") res = fcfs(req, head);
  if(type==="sstf") res = sstf(req, head);
  if(type==="scan") res = scan(req, head, size, dir);
  if(type==="cscan") res = cscan(req, head, size);
  if(type==="look") res = look(req, head, dir);
  if(type==="clook") res = clook(req, head);

  document.getElementById("output").innerHTML =
    `<b>${type.toUpperCase()}</b><br>
     Order: ${res.order.join(" → ")}<br>
     Seek Time: ${res.seekTime}`;

  draw(res.order, colors[type]);
  updateTable(type, res.seekTime);
}

// run all
function runAll(){
  let {req, head, size, dir} = getInput();

  let results = {
    fcfs: fcfs(req,head),
    sstf: sstf(req,head),
    scan: scan(req,head,size,dir),
    cscan: cscan(req,head,size),
    look: look(req,head,dir),
    clook: clook(req,head)
  };

  let best = Object.entries(results).reduce((a,b)=>
    a[1].seekTime < b[1].seekTime ? a : b
  );

  let tbody = document.getElementById("compare");
  tbody.innerHTML = "";

  for(let k in results){
    let row = document.createElement("tr");
    if(k===best[0]) row.classList.add("best");

    row.innerHTML = `<td>${k.toUpperCase()}</td><td>${results[k].seekTime}</td>`;
    tbody.appendChild(row);
  }

  runAlgo(best[0]);
}

function updateTable(type, seek){
  let tbody = document.getElementById("compare");
  let row = document.createElement("tr");
  row.innerHTML = `<td>${type.toUpperCase()}</td><td>${seek}</td>`;
  tbody.appendChild(row);
}