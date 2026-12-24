import React from "react";
import CategoryPage from "../CategoryPage.jsx";
export default function TherapyPage(props) { return <CategoryPage {...props} config={{ title: "Thiết bị vật lý trị liệu", mark: "VLTL", keys: ["therapy"], description: "Thiết bị vật lý trị liệu phục vụ các phương pháp hỗ trợ điều trị, giảm đau và chăm sóc sức khỏe.", related: [{ title: "Phục hồi chức năng", path: "/collections/thiet-bi-phuc-hoi-chuc-nang" }, { title: "Thiết bị PHCN & VLTL", path: "/collections/thiet-bi-phcn-vltl" }] }} />; }
