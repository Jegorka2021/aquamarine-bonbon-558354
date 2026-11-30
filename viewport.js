// Map taps through the canvas contain letterboxing, without rotating the game.
export function gamePoint(clientX,clientY,rect,width,height){
 const scale=Math.min(width/640,height/360);
 return {x:(clientX-rect.left-(width-640*scale)/2)/scale,y:(clientY-rect.top-(height-360*scale)/2)/scale};
}
