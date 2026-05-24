import { useState, useCallback, useEffect } from "react";
import {
  Page,
  Layout,
  Card,
  ResourceList,
  ResourceItem,
  Text,
  Button,
  Modal,
  TextField,
  FormLayout,
  Checkbox,
  Stack,
  Tag,
  Select,
} from "@shopify/polaris";
import { useAuthenticatedFetch } from "../hooks";
import { ResourcePicker } from "@shopify/app-bridge-react";

export default function CategoryMaster() {
  const fetch = useAuthenticatedFetch();
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isResourcePickerOpen, setIsResourcePickerOpen] = useState(false);

  const [editingCategory, setEditingCategory] = useState(null);
  const [name, setName] = useState("");
  const [cartonWeight, setCartonWeight] = useState("1");
  const [includedInCarton, setIncludedInCarton] = useState(true);
  const [mappings, setMappings] = useState([]);
  const [newKeyword, setNewKeyword] = useState("");
  const [mappingType, setMappingType] = useState("PRODUCT");

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    const response = await fetch("/api/categories");
    if (response.ok) {
      const data = await response.json();
      setCategories(data);
    }
    setIsLoading(false);
  }, [fetch]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleOpenModal = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setName(category.name);
      setCartonWeight(category.cartonWeight.toString());
      setIncludedInCarton(category.includedInCarton);
      setMappings(category.mappings);
    } else {
      setEditingCategory(null);
      setName("");
      setCartonWeight("1");
      setIncludedInCarton(true);
      setMappings([]);
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    const categoryData = {
      name,
      cartonWeight,
      includedInCarton,
      mappings,
    };

    const method = editingCategory ? "PUT" : "POST";
    const url = editingCategory ? `/api/categories/${editingCategory.id}` : "/api/categories";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(categoryData),
    });

    if (response.ok) {
      setIsModalOpen(false);
      fetchCategories();
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure?")) {
      const response = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (response.ok) fetchCategories();
    }
  };

  const handleSelection = (resources) => {
    setIsResourcePickerOpen(false);
    const newMappings = resources.selection.map((item) => ({
      type: item.variants ? "PRODUCT" : "VARIANT",
      value: item.id,
      label: item.title,
    }));
    setMappings([...mappings, ...newMappings]);
  };

  const addKeywordMapping = () => {
    if (!newKeyword || newKeyword.length < 3) {
        alert("Keyword must be at least 3 characters.");
        return;
    }
    setMappings([...mappings, { type: mappingType, value: newKeyword }]);
    setNewKeyword("");
  };

  const removeMapping = (index) => {
    const newMappings = [...mappings];
    newMappings.splice(index, 1);
    setMappings(newMappings);
  };

  return (
    <Page
      title="Category Master"
      primaryAction={{ content: "Add Category", onAction: () => handleOpenModal() }}
    >
      <Layout>
        <Layout.Section>
          <Card sectioned>
            <ResourceList
              resourceName={{ singular: "category", plural: "categories" }}
              items={categories}
              loading={isLoading}
              renderItem={(item) => (
                <ResourceItem
                  id={item.id}
                  onClick={() => handleOpenModal(item)}
                  accessibilityLabel={`Edit ${item.name}`}
                >
                  <Stack distribution="equalSpacing">
                    <Stack vertical spacing="extraTight">
                      <Text variant="bodyMd" fontWeight="bold" as="h3">
                        {item.name}
                      </Text>
                      <Text color="subdued" as="span">
                        {item.cartonWeight} kg/carton | {item.includedInCarton ? "Included" : "Excluded"}
                      </Text>
                    </Stack>
                    <Button destructive onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}>Delete</Button>
                  </Stack>
                </ResourceItem>
              )}
            />
          </Card>
        </Layout.Section>
      </Layout>

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? "Edit Category" : "Add Category"}
        primaryAction={{ content: "Save", onAction: handleSave }}
        secondaryActions={[{ content: "Cancel", onAction: () => setIsModalOpen(false) }]}
      >
        <Modal.Section>
          <FormLayout>
            <TextField label="Category Name" value={name} onChange={setName} autoFocus />
            <TextField label="Carton Weight (kg/units)" type="number" value={cartonWeight} onChange={setCartonWeight} />
            <Checkbox label="Included in Carton Calculation" checked={includedInCarton} onChange={setIncludedInCarton} />

            <Text variant="headingMd" as="h3">Product Mappings</Text>

            <Stack vertical>
              {mappings.map((m, i) => (
                <Tag key={i} onRemove={() => removeMapping(i)}>
                  {m.type}: {m.value}
                </Tag>
              ))}
            </Stack>

            <Stack distribution="fill">
              <Select
                label="Mapping Type"
                options={[
                  { label: "Product/Variant", value: "PRODUCT" },
                  { label: "Tag", value: "TAG" },
                  { label: "Keyword", value: "KEYWORD" },
                ]}
                value={mappingType}
                onChange={setMappingType}
              />
              {mappingType === "PRODUCT" ? (
                <Button onClick={() => setIsResourcePickerOpen(true)}>Select Products</Button>
              ) : (
                <Stack alignment="trailing">
                  <TextField
                    label="Value"
                    value={newKeyword}
                    onChange={setNewKeyword}
                    placeholder={mappingType === "TAG" ? "e.g. Vegetables" : "e.g. Tomato"}
                  />
                  <Button onClick={addKeywordMapping}>Add</Button>
                </Stack>
              )}
            </Stack>
          </FormLayout>
        </Modal.Section>
      </Modal>

      <ResourcePicker
        resourceType="Product"
        showVariants={true}
        open={isResourcePickerOpen}
        onSelection={handleSelection}
        onCancel={() => setIsResourcePickerOpen(false)}
      />
    </Page>
  );
}
