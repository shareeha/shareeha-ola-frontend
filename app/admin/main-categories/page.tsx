"use client";
import { FolderPlus } from "lucide-react";
import { useMainCategories } from "./hooks/useMainCategories";
import CategoriesTable from "./components/CategoriesTable";
import AddModal from "./components/AddModal";
import EditModal from "./components/EditModal";
import DeleteModal from "./components/DeleteModal";

export default function MainCategoriesPage() {
  const {
    categories,
    filtered,
    search,
    setSearch,
    filter,
    setFilter,
    sortBy,
    setSortBy,
    fetchLoading,
    isRefreshing,
    stats,
    refreshCategories,
    showModal,
    setShowModal,
    name,
    setName,
    error,
    loading,
    handleAdd,
    editCat,
    setEditCat,
    editName,
    setEditName,
    editError,
    editLoading,
    handleEdit,
    confirmDelete,
    setConfirmDelete,
    deleteLoading,
    confirmDeleteAction,
  } = useMainCategories();

  return (
    <div className="space-y-5 pb-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-gray-200/80 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            التصنيفات الرئيسية
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            إدارة وتصنيف المنتجات ومتابعة عدد الأصناف التابعة لكل فئة
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-sm hover:shadow active:scale-98 whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4" />
            <span>إضافة تصنيف جديد</span>
          </button>
        </div>
      </div>

      {/* Categories Table with Filters & Stats */}
      <CategoriesTable
        categories={categories}
        filtered={filtered}
        search={search}
        filter={filter}
        sortBy={sortBy}
        loading={fetchLoading}
        isRefreshing={isRefreshing}
        stats={stats}
        onSearchChange={setSearch}
        onFilterChange={setFilter}
        onSortChange={setSortBy}
        onRefresh={refreshCategories}
        onEdit={(cat) => {
          setEditCat(cat);
          setEditName(cat.name);
        }}
        onDelete={setConfirmDelete}
        onAddNew={() => setShowModal(true)}
      />

      {/* Add Modal */}
      {showModal && (
        <AddModal
          name={name}
          error={error}
          loading={loading}
          onNameChange={setName}
          onSubmit={handleAdd}
          onClose={() => {
            setShowModal(false);
            setName("");
          }}
        />
      )}

      {/* Edit Modal */}
      {editCat && (
        <EditModal
          editCat={editCat}
          editName={editName}
          editError={editError}
          editLoading={editLoading}
          onNameChange={setEditName}
          onSubmit={handleEdit}
          onClose={() => setEditCat(null)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <DeleteModal
          category={confirmDelete}
          loading={deleteLoading}
          onConfirm={confirmDeleteAction}
          onClose={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
