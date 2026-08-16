import { ingredientsReducer, fetchIngredients } from '../ingredients-slice';
import { TIngredient } from '@utils-types';

const mockIngredients: TIngredient[] = [
  {
    _id: 'bun-1',
    name: 'Тестовая булка',
    type: 'bun',
    proteins: 1,
    fat: 1,
    carbohydrates: 1,
    calories: 1,
    price: 100,
    image: 'img.png',
    image_mobile: 'img-mobile.png',
    image_large: 'img-large.png'
  }
];

const initialState = {
  items: [],
  isLoading: false,
  error: null
};

describe('ingredientsReducer', () => {
  it('должен вернуть исходное состояние для неизвестного экшена', () => {
    const state = ingredientsReducer(undefined, { type: 'UNKNOWN' });
    expect(state).toEqual(initialState);
  });

  it('fetchIngredients.pending - включает загрузку и сбрасывает ошибку', () => {
    const startState = { ...initialState, error: 'старая ошибка' };
    const state = ingredientsReducer(
      startState,
      fetchIngredients.pending('requestId', undefined)
    );
    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('fetchIngredients.fulfilled - записывает список ингредиентов', () => {
    const state = ingredientsReducer(
      { ...initialState, isLoading: true },
      fetchIngredients.fulfilled(mockIngredients, 'requestId', undefined)
    );
    expect(state.isLoading).toBe(false);
    expect(state.items).toEqual(mockIngredients);
  });

  it('fetchIngredients.rejected - записывает текст ошибки', () => {
    const state = ingredientsReducer(
      { ...initialState, isLoading: true },
      fetchIngredients.rejected(
        new Error('Ошибка сети'),
        'requestId',
        undefined
      )
    );
    expect(state.isLoading).toBe(false);
    expect(state.error).toBe('Ошибка сети');
  });
});
