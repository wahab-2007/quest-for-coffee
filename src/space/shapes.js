function path(ctx, points, closed = false) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  if (closed) ctx.closePath();
}

function outline(ctx) {
  ctx.fill();
  ctx.stroke();
}

function circle(ctx, x, y, radius) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
}

function drawing(paint) {
  return (ctx, color) => {
    ctx.save();
    ctx.strokeStyle = `${color}c0`;
    ctx.fillStyle = `${color}32`;
    ctx.lineWidth = .075;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    paint(ctx);
    ctx.restore();
  };
}

export const spaceShapes = {
  ringedPlanet: drawing(ctx => {
    circle(ctx, 0, 0, .53);
    outline(ctx);
    ctx.beginPath();
    ctx.ellipse(0, .04, .96, .26, -.37, -.89, Math.PI + .89);
    ctx.stroke();
  }),

  comet: drawing(ctx => {
    ctx.beginPath();
    ctx.moveTo(.29, -.16);
    ctx.quadraticCurveTo(-.29, -.39, -.91, -.65);
    ctx.quadraticCurveTo(-.47, -.05, .18, .41);
    ctx.stroke();
    path(ctx, [[-.83, -.12], [-.48, .15]]);
    ctx.stroke();
    circle(ctx, .36, .14, .34);
    outline(ctx);
  }),

  satellite: drawing(ctx => {
    path(ctx, [[-.31, 0], [-.43, 0]]);
    ctx.stroke();
    path(ctx, [[.31, 0], [.43, 0]]);
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(-.91, -.27, .48, .54);
    ctx.rect(.43, -.27, .48, .54);
    outline(ctx);
    ctx.beginPath();
    ctx.moveTo(-.67, -.27);
    ctx.lineTo(-.67, .27);
    ctx.moveTo(.67, -.27);
    ctx.lineTo(.67, .27);
    ctx.stroke();
    path(ctx, [[-.29, -.32], [.12, -.32], [.29, -.15], [.29, .34], [-.29, .34]], true);
    outline(ctx);
    path(ctx, [[-.08, -.32], [-.08, -.57], [.14, -.68]]);
    ctx.stroke();
  }),

  crescent: drawing(ctx => {
    ctx.beginPath();
    ctx.moveTo(.48, -.62);
    ctx.bezierCurveTo(-.11, -1, -.76, -.52, -.75, .04);
    ctx.bezierCurveTo(-.72, .77, .19, .99, .68, .49);
    ctx.bezierCurveTo(.24, .49, -.04, .21, -.02, -.16);
    ctx.bezierCurveTo(0, -.42, .2, -.6, .48, -.62);
    ctx.closePath();
    outline(ctx);
  }),

  asteroid: drawing(ctx => {
    path(ctx, [[-.84, .16], [-.61, -.45], [-.11, -.72], [.48, -.62], [.76, -.27], [.72, .38], [.22, .72], [-.37, .59]], true);
    outline(ctx);
    path(ctx, [[-.61, -.45], [-.21, -.22], [.11, -.29], [.48, -.62]]);
    ctx.stroke();
    path(ctx, [[-.21, -.22], [-.27, .19], [.13, .43]]);
    ctx.stroke();
  }),

  dish: drawing(ctx => {
    ctx.beginPath();
    ctx.moveTo(-.71, -.38);
    ctx.quadraticCurveTo(.04, -.61, .65, .45);
    ctx.quadraticCurveTo(-.29, .78, -.71, -.38);
    ctx.closePath();
    outline(ctx);
    path(ctx, [[-.18, .15], [.32, -.41]]);
    ctx.stroke();
    circle(ctx, .34, -.45, .1);
    outline(ctx);
    path(ctx, [[-.22, .36], [-.59, .73], [-.04, .62]]);
    ctx.stroke();
  }),

  sparkle: drawing(ctx => {
    ctx.beginPath();
    ctx.moveTo(0, -.93);
    ctx.quadraticCurveTo(.07, -.09, .8, 0);
    ctx.quadraticCurveTo(.07, .09, 0, .93);
    ctx.quadraticCurveTo(-.07, .09, -.8, 0);
    ctx.quadraticCurveTo(-.07, -.09, 0, -.93);
    ctx.closePath();
    outline(ctx);
  }),

  orbit: drawing(ctx => {
    ctx.beginPath();
    ctx.ellipse(0, 0, .9, .43, -.63, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, .9, .43, .63, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, 0, 0, .15);
    outline(ctx);
    circle(ctx, .69, -.51, .104);
    outline(ctx);
  }),
};
