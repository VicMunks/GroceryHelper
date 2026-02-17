"use client";

import { useEffect, useState } from "react";




export default function ShoppingPage() {
    type Category = {
        id: string;
        name: string;
    };

    const [categories, setCategories] = useState<Category[]>([]);
    const [categoryId, setCategoryId] = useState<string>("");
    const [isCreatingCategory, setIsCreatingCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState("");

    type Product = {
        id: string;
        name: string;
        category_id: Category["id"];
        frequency: string;
        default_amount: number;
    };

    const [name, setName] = useState("");
    const [frequency, setFrequency] = useState("weekly");
    const [amount, setAmount] = useState(1);  
    const [checked, setChecked] = useState<Record<string, boolean>>({});

    const [lastReset, setLastReset] = useState<Date | null>(null);

    const [products, setProducts] = useState<Product[]>([]);

    const categoryMap = Object.fromEntries(
        categories.map((c) => [c.id, c.name])
    );

    const shoppingList = products.filter((p) => checked[p.id]);

    const productsByCategory = products.reduce<Record<string, Product[]>>(
        (acc, product) => {
            const key = product.category_id ?? "uncategorized";

            if (!acc[key]) {
                acc[key] = [];
            }

            acc[key].push(product);
            return acc;
        },
        {}
    );

    async function createProduct() {
        await fetch("/api/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name,
                category_id: categoryId,
                frequency,
                default_amount: amount,
            }),
        });

        const res = await fetch("/api/products");

        const data = await res.json();
        setProducts(data.products);

        setName("");
        setAmount(1);
        setFrequency("weekly");
        setCategoryId("");
    }

    async function createCategory() {
        if (!newCategoryName.trim()) return;

        const res = await fetch("/api/categories", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: newCategoryName }),
        });

        if (!res.ok) {
            alert("Kunne ikke oprette kategori");
            return;
        }

        const category = await res.json();

        // opdatér listen
        setCategories((prev) => [...prev, category]);

        // vælg den nye kategori
        setCategoryId(category.id);

        // ryd popup
        setNewCategoryName("");
        setIsCreatingCategory(false);
    }

    const shoppingListByCategory = shoppingList.reduce<Record<string, Product[]>>(
        (acc, product) => {
            const key = product.category_id ?? "uncategorized";
            acc[key] ??= [];
            acc[key].push(product);
            return acc;
        },
        {}
    );

    function toggle(id: string) {
        setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
    }


    useEffect(() => {
        fetch("/api/categories")
            .then((res) => res.json())
            .then(setCategories);
        fetch("/api/products")
            .then((res) => res.json())
            .then((data) => {
                setProducts(data.products);
                setLastReset(data.lastResetAt ? new Date(data.lastResetAt) : null);

                const initial: Record<string, boolean> = {};
                data.products.forEach((p: Product) => {
                    if (p.frequency === "weekly") initial[p.id] = true;
                    if (p.frequency === "biweekly" && (!data.lastResetAt || Date.now() - new Date(data.lastResetAt).getTime() > 14 * 86400000))
                        initial[p.id] = true;
                    if (p.frequency === "monthly" && (!data.lastResetAt || Date.now() - new Date(data.lastResetAt).getTime() > 30 * 86400000))
                        initial[p.id] = true;
                });

                setChecked(initial);
      });

    }, []);


    console.log(products);

    async function resetWeek() {
        await fetch("/api/settings/reset", { method: "POST" });
        setLastReset(new Date());

        const initial: Record<string, boolean> = {};
        products.forEach((p) => {
            if (p.frequency === "weekly") initial[p.id] = true;
        });
        setChecked(initial);
    }

    return (
        <div>
            {isCreatingCategory && (
                <div style={{ border: "1px solid black", padding: 12, marginBottom: 12 }}>
                    <h3>Opret ny kategori</h3>

                    <input
                        placeholder="Kategori-navn"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                    />

                    <div>
                        <button onClick={createCategory}>Opret</button>
                        <button
                            onClick={() => {
                                setIsCreatingCategory(false);
                                setNewCategoryName("");
                            }}
                        >
                            Annuller
                        </button>
                    </div>
                </div>
            )}

            <div>
                <input placeholder="Navn" value={name} onChange={(e) => setName(e.target.value)} />
                <select
                    value={categoryId}
                    onChange={(e) => {
                        if (e.target.value === "__new__") {
                            setIsCreatingCategory(true);
                            setCategoryId("");
                        } else {
                            setCategoryId(e.target.value);
                        }
                    }}
                >
                    <option key="__placeholder__" value="">
                        Vælg kategori
                    </option>

                    {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.name}
                        </option>
                    ))}

                    <option key="__new__" value="__new__">
                        + Opret ny kategori
                    </option>
                </select>



                <select value={frequency} onChange={(e) => setFrequency(e.target.value)}>
                    <option value="weekly">Ugentlig</option>
                    <option value="biweekly">Hver 2. uge</option>
                    <option value="monthly">Månedlig</option>
                </select>

                <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
                <button
                    onClick={createProduct}
                    disabled={!name.trim() || !categoryId}
                >
                    Tilføj
                </button>
            </div>
            <div>
                <h1>Shopping List</h1>

                {Object.entries(productsByCategory).map(([categoryId, items]) => (
                    <div key={categoryId} style={{ marginBottom: 16 }}>
                        <h3>
                        {categoryMap[categoryId] ?? "Ukategoriseret"} ({items.length})
                        </h3>

                        <ul>
                            {items.map((p) => (
                                <li key={p.id}>
                                    <input
                                        type="checkbox"
                                        checked={!!checked[p.id]}
                                        onChange={() => toggle(p.id)}
                                    />
                                    {p.name} – {p.frequency}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}

            </div>
            <h2>Indkøbsliste</h2>

            {Object.entries(shoppingListByCategory).map(([categoryId, items]) => (
                <div key={categoryId} style={{ marginBottom: 16 }}>
                    <h3>
                    {categoryMap[categoryId] ?? "Ukategoriseret"} ({items.length})
                    </h3>

                    <ul>
                        {items.map((p) => (
                            <li key={p.id}>
                                {p.name} ({p.default_amount})
                            </li>
                        ))}
                    </ul>
                </div>
            ))}

            <button onClick={resetWeek}>Ny uge</button>
        </div>
    )

}