// HanDocs-300-v1. Each group is in page order, left to right, top to bottom.
// Only the low-resolution scans had flagged pages or mismatched sentences.
(() => {
  const study = document.querySelector('.hdStudy');
  if (!study) return;
  const review = new Set([3,8,12,14,18,19,20,24,25,28,33,34,36,37,42,43,45,48,51,52,60,61,65,70,71,72,74,75,76,78,79,82,84,85,90,92,95,96,98,100]);
  const differences = new Set([3,14,20,42,45,71,78,84,85,96]);
  const ns = 'http://www.w3.org/2000/svg';
  study.querySelectorAll('.hdPlot').forEach((plot, group) => {
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox','0 0 120 120');
    for (let row=0;row<10;row++){
      const line = document.createElementNS(ns,'g');
      line.style.setProperty('--index',group*2+row);
      for(let column=0;column<10;column++){
        const page = row*10+column+1;
        const dot = document.createElementNS(ns,'circle');
        dot.setAttribute('cx',6+12*column);
        dot.setAttribute('cy',6+12*row);
        dot.setAttribute('r',group===2 && review.has(page)?3.7:2.6);
        if(group===2 && review.has(page)) dot.classList.add('review');
        if(group===2 && differences.has(page)) dot.classList.add('diff');
        line.append(dot);
      }
      svg.append(line);
    }
    plot.append(svg);
  });
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio>=0.6) study.classList.add('showRows');
    else if (!entry.isIntersecting) study.classList.remove('showRows');
  },{threshold:[0,0.6]});
  observer.observe(study);
})();
