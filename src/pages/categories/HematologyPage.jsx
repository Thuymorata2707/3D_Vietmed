import React from "react";
import CategoryPage from "../CategoryPage.jsx";
export default function HematologyPage(props) { return <CategoryPage {...props} config={{ title: "Máy xét nghiệm huyết học", mark: "LAB", keys: ["lab"], matches: (item) => /huyết học|hematology|\bbc[- ]/i.test(`${item.label} ${item.type} ${item.name} ${item.model}`), description: "Các hệ thống phân tích huyết học tự động và thiết bị phục vụ phòng xét nghiệm.", related: [{ title: "Máy xét nghiệm", path: "/collections/may-xet-nghiem" }] }} />; }
