import {
  constructorReducer,
  addIngredient,
  removeIngredient,
  moveIngredient,
  clearConstructor
} from '../constructor-slice';
import { TIngredient } from '@utils-types';

const bun: TIngredient = {
  _id: 'bun-1',
  name: 'Тестовая булка',
  type: 'bun',
  proteins: 1,
  fat: 1,
  carbohydrates: 1,
  calories: 1,
  price: 100,
  image: 'bun.png',
  image_mobile: 'bun-mobile.png',
  image_large: 'bun-large.png'
};

const main: TIngredient = {
  _id: 'main-1',
  name: 'Тестовая начинка',
  type: 'main',
  proteins: 2,
  fat: 2,
  carbohydrates: 2,
  calories: 2,
  price: 200,
  image: 'main.png',
  image_mobile: 'main-mobile.png',
  image_large: 'main-large.png'
};

const initialState = constructorReducer(undefined, { type: '@@INIT' });

describe('constructorReducer', () => {
  it('должен вернуть исходное состояние для неизвестного экшена', () => {
    const state = constructorReducer(undefined, { type: 'UNKNOWN' });
    expect(state).toEqual(initialState);
  });

  it('addIngredient с булкой - записывает в bun', () => {
    const state = constructorReducer(initialState, addIngredient(bun));
    expect(state.bun).not.toBeNull();
    expect(state.bun?.name).toBe(bun.name);
    expect(state.bun?.id).toBeDefined();
    expect(state.ingredients).toHaveLength(0);
  });

  it('addIngredient с начинкой - добавляет в ingredients', () => {
    const state = constructorReducer(initialState, addIngredient(main));
    expect(state.bun).toBeNull();
    expect(state.ingredients).toHaveLength(1);
    expect(state.ingredients[0].name).toBe(main.name);
    expect(state.ingredients[0].id).toBeDefined();
  });

  it('removeIngredient - удаляет ингредиент по id', () => {
    const added = constructorReducer(initialState, addIngredient(main));
    const idToRemove = added.ingredients[0].id;
    const state = constructorReducer(added, removeIngredient(idToRemove));
    expect(state.ingredients).toHaveLength(0);
  });

  it('moveIngredient с direction "down" - меняет местами с соседом снизу', () => {
    let state = constructorReducer(initialState, addIngredient(main));
    state = constructorReducer(
      state,
      addIngredient({ ...main, _id: 'main-2', name: 'Вторая начинка' })
    );

    const firstId = state.ingredients[0].id;
    const secondId = state.ingredients[1].id;

    const moved = constructorReducer(
      state,
      moveIngredient({ index: 0, direction: 'down' })
    );

    expect(moved.ingredients[0].id).toBe(secondId);
    expect(moved.ingredients[1].id).toBe(firstId);
  });

  it('moveIngredient с direction "up" - меняет местами с соседом сверху', () => {
    let state = constructorReducer(initialState, addIngredient(main));
    state = constructorReducer(
      state,
      addIngredient({ ...main, _id: 'main-2', name: 'Вторая начинка' })
    );

    const firstId = state.ingredients[0].id;
    const secondId = state.ingredients[1].id;

    const moved = constructorReducer(
      state,
      moveIngredient({ index: 1, direction: 'up' })
    );

    expect(moved.ingredients[0].id).toBe(secondId);
    expect(moved.ingredients[1].id).toBe(firstId);
  });

  it('clearConstructor - сбрасывает состояние конструктора', () => {
    let state = constructorReducer(initialState, addIngredient(bun));
    state = constructorReducer(state, addIngredient(main));

    const cleared = constructorReducer(state, clearConstructor());
    expect(cleared).toEqual(initialState);
  });
});
