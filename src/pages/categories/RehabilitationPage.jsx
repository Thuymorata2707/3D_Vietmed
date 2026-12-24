import React from "react";
import CategoryPage from "../CategoryPage.jsx";
export default function RehabilitationPage(props) { return <CategoryPage {...props} config={{ title: "Thiết bị phục hồi chức năng", mark: "PHCN", keys: ["rehab"], description: "Thiết bị hỗ trợ tập luyện và phục hồi chức năng trong quá trình chăm sóc và vận động.", related: [{ title: "Vật lý trị liệu", path: "/collections/thiet-bi-vat-ly-tri-lieu" }, { title: "Thiết bị PHCN & VLTL", path: "/collections/thiet-bi-phcn-vltl" }] }} />; }
