export class SceneManager {
  constructor(scene) {
    this.scene = scene;
    this.entities = [];
  }

  add(entity) {
    this.entities.push(entity);
    return entity;
  }

  update(dt) {
    for (const entity of this.entities) {
      if (entity.active) entity.update(dt);
    }
  }

  display() {
    for (const entity of this.entities) {
      if (entity.visible) entity.display();
    }
  }
}
