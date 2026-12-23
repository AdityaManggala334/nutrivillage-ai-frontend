import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { Recipe } from "@/schemas/domain";

export interface RecipeIngredientsProps {
  readonly recipe: Recipe;
}

/** FR-11: daftar bahan resep yang ringkas. React Server Component. */
export function RecipeIngredients({ recipe }: RecipeIngredientsProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-baseline justify-between gap-2">
          <CardTitle>Bahan</CardTitle>
          <span className="text-xs text-stone-500 dark:text-stone-400">
            {recipe.servings} porsi
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-stone-100 dark:divide-stone-800">
          {recipe.ingredients.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="text-stone-700 dark:text-stone-200">{item.name}</span>
              <span className="shrink-0 font-semibold tabular-nums text-stone-900 dark:text-stone-50">
                {item.quantity} {item.unit}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 border-t border-stone-200 pt-3 text-[11px] text-stone-400 dark:border-stone-800">
          Takaran sesuai resep aktual. Estimasi biaya bahan ada di bagian Harga Menu.
        </p>
      </CardContent>
    </Card>
  );
}
