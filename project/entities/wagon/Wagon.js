export class Wagon {
  constructor(scene) {
    this.scene = scene;
    this.position = [0, 0, 0];
    this.visible = true;
    this.carriedBales = [];
    this.nearbyBale = null;
  }

  getPosition() {
    return this.position;
  }

  pickupBale(bale) {
    this.carriedBales.push(bale);
    this.nearbyBale = null;
  }

  dropLastBale() {
    return this.carriedBales.pop();
  }

  update(dt) {}
  display() {}
}