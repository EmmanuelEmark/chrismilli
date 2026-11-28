import {
  useEffect,
  useState
} from "react";

import {
  Link,
  useNavigate,
  useParams
} from "react-router-dom";

import {
  ArrowLeft,
  UploadCloud,
  Save
} from "lucide-react";

import toast from "react-hot-toast";

import api, {
  getErrorMessage
} from "../services/api";

import { CATEGORIES } from "../types";

import type {
  Product,
  ProductImage
} from "../types";

const initialForm = {
  name: "",
  brand: "",
  category: "Red Wine",
  description: "",
  bottleSize: "750ml",
  bottlePrice: "",
  cartonPrice: "",
  bottlesPerCarton: "6",
  stock: "",
  alcoholPercentage: "",
  country: "",
  featured: false,
  status: "draft"
};

export default function ProductForm() {
  const { id } = useParams();

  const navigate = useNavigate();

  const isEditing = Boolean(id);

  const [form, setForm] = useState(initialForm);

  const [files, setFiles] = useState<File[]>([]);

  const [existingImages, setExistingImages] =
    useState<ProductImage[]>([]);

  const [previews, setPreviews] =
    useState<string[]>([]);

  const [loading, setLoading] =
    useState(isEditing);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  // ========================================
  // LOAD PRODUCT FOR EDITING
  // ========================================

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    api
      .get("/products/admin/all", {
        signal: controller.signal
      })
      .then(({ data }) => {
        const product = data.products.find(
          (item: Product) => item._id === id
        ) as Product | undefined;

        if (!product) {
          throw new Error("Product not found");
        }

        setForm({
          name: product.name,
          brand: product.brand,
          category: product.category,
          description: product.description,
          bottleSize: product.bottleSize,
          bottlePrice: String(product.bottlePrice),
          cartonPrice: String(product.cartonPrice),
          bottlesPerCarton: String(
            product.bottlesPerCarton
          ),
          stock: String(product.stock),
          alcoholPercentage: String(
            product.alcoholPercentage
          ),
          country: product.country || "",
          featured: product.featured,
          status: product.status
        });

        setExistingImages(product.images);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(error));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();

  }, [id]);

  // ========================================
  // GENERATE LOCAL IMAGE PREVIEWS
  // ========================================

  useEffect(() => {
    const urls = files.map(
      (file) => URL.createObjectURL(file)
    );

    setPreviews(urls);

    return () => {
      urls.forEach(
        (url) => URL.revokeObjectURL(url)
      );
    };
  }, [files]);

  const changeField = (
    key: keyof typeof initialForm,
    value: string | boolean
  ) => {
    setForm((current) => ({
      ...current,
      [key]: value
    }));
  };

  // ========================================
  // SAVE PRODUCT
  // ========================================

  const saveProduct = async () => {
    if (!isEditing && files.length === 0) {
      toast.error(
        "Upload at least one product image"
      );

      return;
    }

    if (existingImages.length + files.length > 5) {
      toast.error(
        "A maximum of five images is allowed"
      );

      return;
    }

    setSaving(true);

    try {
      const data = new FormData();

      Object.entries(form).forEach(
        ([key, value]) => {
          data.append(key, String(value));
        }
      );

      files.forEach((file) => {
        data.append("images", file);
      });

      if (isEditing) {
        await api.patch(
          `/products/${id}`,
          data
        );

      } else {
        await api.post("/products", data);
      }

      toast.success(
        isEditing
          ? "Product updated successfully"
          : "Product created successfully"
      );

      navigate("/admin/products");

    } catch (error) {
      toast.error(getErrorMessage(error));

    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="empty-state">
        Loading product...
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state">
        <p>{error}</p>

        <Link to="/admin/products">
          Return to products
        </Link>
      </div>
    );
  }

  return (
    <section className="admin-content">

      <Link
        className="text-link"
        to="/admin/products"
      >
        <ArrowLeft size={18} />
        Back to products
      </Link>

      <h1>
        {isEditing
          ? "Edit product"
          : "Add new product"}
      </h1>

      <p className="muted">
        Manage product information, pricing,
        inventory and images.
      </p>

      <form
        className="product-form"
        onSubmit={(event) => {
          event.preventDefault();
          void saveProduct();
        }}
      >

        {/* BASIC INFORMATION */}

        <div className="admin-panel">

          <h2>Basic information</h2>

          <div className="form-grid">

            <label>
              Product name

              <input
                required
                maxLength={150}
                value={form.name}
                onChange={(event) =>
                  changeField(
                    "name",
                    event.target.value
                  )
                }
              />
            </label>

            <label>
              Brand

              <input
                required
                value={form.brand}
                onChange={(event) =>
                  changeField(
                    "brand",
                    event.target.value
                  )
                }
              />
            </label>

            <label>
              Category

              <select
                value={form.category}
                onChange={(event) =>
                  changeField(
                    "category",
                    event.target.value
                  )
                }
              >
                {CATEGORIES.map((category) => (
                  <option
                    key={category}
                    value={category}
                  >
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Country of origin

              <input
                value={form.country}
                onChange={(event) =>
                  changeField(
                    "country",
                    event.target.value
                  )
                }
              />
            </label>

            <label>
              Bottle size

              <input
                required
                placeholder="750ml"
                value={form.bottleSize}
                onChange={(event) =>
                  changeField(
                    "bottleSize",
                    event.target.value
                  )
                }
              />
            </label>

            <label>
              Alcohol percentage

              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                required
                value={form.alcoholPercentage}
                onChange={(event) =>
                  changeField(
                    "alcoholPercentage",
                    event.target.value
                  )
                }
              />
            </label>

            <label className="span-two">
              Product description

              <textarea
                required
                rows={5}
                maxLength={5000}
                value={form.description}
                onChange={(event) =>
                  changeField(
                    "description",
                    event.target.value
                  )
                }
              />
            </label>

          </div>

        </div>

        {/* PRICING AND STOCK */}

        <div className="admin-panel">

          <h2>Pricing and inventory</h2>

          <div className="form-grid">

            {[
              {
                key: "bottlePrice",
                label: "Price per bottle (₦)",
                min: 0,
                step: "0.01"
              },
              {
                key: "cartonPrice",
                label: "Price per carton (₦)",
                min: 0,
                step: "0.01"
              },
              {
                key: "bottlesPerCarton",
                label: "Bottles per carton",
                min: 1,
                step: "1"
              },
              {
                key: "stock",
                label: "Available individual bottles",
                min: 0,
                step: "1"
              }
            ].map((field) => (
              <label key={field.key}>

                {field.label}

                <input
                  type="number"
                  required
                  min={field.min}
                  step={field.step}
                  value={
                    form[
                      field.key as keyof typeof form
                    ] as string
                  }
                  onChange={(event) =>
                    changeField(
                      field.key as keyof typeof form,
                      event.target.value
                    )
                  }
                />

              </label>
            ))}

          </div>

          <p className="muted">

            Available full cartons:{" "}

            {Math.floor(
              Number(form.stock) /
                Math.max(
                  1,
                  Number(form.bottlesPerCarton)
                )
            )}

          </p>

        </div>

        {/* PRODUCT IMAGES */}

        <div className="admin-panel">

          <h2>Product images</h2>

          <p className="muted">
            Maximum five images.
            JPEG, PNG or WebP.
            Maximum 5 MB per image.
          </p>

          <label className="upload-area">

            <UploadCloud size={38} />

            <strong>
              Select product images
            </strong>

            <span>
              Images are stored in Cloudflare R2
            </span>

            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {

                const selected = Array.from(
                  event.target.files || []
                );

                if (
                  selected.length +
                    existingImages.length >
                  5
                ) {
                  toast.error(
                    "Maximum five images allowed"
                  );

                  return;
                }

                if (
                  selected.some(
                    (file) =>
                      file.size > 5 * 1024 * 1024 ||
                      ![
                        "image/jpeg",
                        "image/png",
                        "image/webp"
                      ].includes(file.type)
                  )
                ) {
                  toast.error(
                    "Invalid image type or size"
                  );

                  return;
                }

                setFiles(selected);
              }}
            />

          </label>

          <div className="upload-previews">

            {existingImages.map((image) => (
              <img
                key={image.publicId}
                src={image.url}
                alt="Existing product"
              />
            ))}

            {previews.map((url, index) => (
              <div key={url}>

                <img
                  src={url}
                  alt={`New product image ${index + 1}`}
                />

                <button
                  className="outline-button"
                  type="button"
                  onClick={() =>
                    setFiles((current) =>
                      current.filter(
                        (_, i) => i !== index
                      )
                    )
                  }
                >
                  Remove
                </button>

              </div>
            ))}

          </div>

        </div>

        {/* PUBLICATION */}

        <div className="admin-panel">

          <h2>Publication settings</h2>

          <label>
            Product status

            <select
              value={form.status}
              onChange={(event) =>
                changeField(
                  "status",
                  event.target.value
                )
              }
            >
              <option value="draft">
                Draft — hidden from customers
              </option>

              <option value="published">
                Published — visible to customers
              </option>

            </select>

          </label>

          <label className="checkbox-label">

            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) =>
                changeField(
                  "featured",
                  event.target.checked
                )
              }
            />

            Feature this product on the homepage

          </label>

        </div>

        <button
          className="primary-button"
          disabled={saving}
          type="submit"
        >
          <Save size={20} />

          {saving
            ? "Saving product..."
            : isEditing
              ? "Save changes"
              : "Create product"}

        </button>

      </form>

    </section>
  );
}