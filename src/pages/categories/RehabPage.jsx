import React from "react";
import CategoryPage from "../CategoryPage.jsx";
export default function RehabPage(props) { return <CategoryPage {...props} config={{ title: "Thiết bị PHCN & VLTL", mark: "PHCN", keys: ["therapy", "rehab"], description: "Giải pháp vật lý trị liệu và phục hồi chức năng, gồm thiết bị Minato cùng các hệ thống chuyên dụng.", related: [{ title: "Phục hồi chức năng", path: "/collections/thiet-bi-phuc-hoi-chuc-nang" }, { title: "Vật lý trị liệu", path: "/collections/thiet-bi-vat-ly-tri-lieu" }] }} />; }
