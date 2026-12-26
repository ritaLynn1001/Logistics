import { useEffect, useState } from "react";
import { IoIosPersonAdd } from "react-icons/io";
import { IoArrowBackSharp } from "react-icons/io5";
import { RiCloseLine } from "react-icons/ri";
import { useNavigate } from "react-router-dom";

const CreateDriver = () => {
  const [openForm, setOpenForm] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    vehicleNo: "",
    password: "",
    township: "",
    city: "",
  });
  const [cities, setCities] = useState([]);
  const [townships, setTownships] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const response = await fetch("/api/locations/cities");
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Could not load cities.");
        setCities(result.data ?? []);
      } catch (requestError) {
        setError(requestError.message || "Failed to load cities.");
      }
    };
    fetchCities();
  }, []);

  useEffect(() => {
    if (!formData.city) {
      setTownships([]);
      return;
    }

    const controller = new AbortController();
    const fetchTownships = async () => {
      try {
        const response = await fetch(`/api/locations/cities/${formData.city}/townships`, {
          signal: controller.signal,
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Could not load townships.");
        setTownships(result.data ?? []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setTownships([]);
          setError(requestError.message || "Failed to load townships.");
        }
      }
    };
    fetchTownships();
    return () => controller.abort();
  }, [formData.city]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "city" ? { township: "" } : {}),
    }));
  };

  const backToDashboard = (event) => {
    event.preventDefault();
    navigate("/admin/drivers");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch("/api/drivers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          vehicleNo: formData.vehicleNo,
          password: formData.password,
          townshipId: Number(formData.township),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Failed to create driver.");
      navigate("/admin/drivers");
    } catch (requestError) {
      setError(requestError.message || "Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative flex min-h-screen w-screen flex-col justify-center bg-gray-200">
      <button onClick={backToDashboard} className="fixed left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg font-bold">
        <IoArrowBackSharp className="text-xl font-bold text-red-500" />
      </button>
      <div className="mt-10 flex w-64 min-w-100 max-w-150 flex-col self-center rounded-lg bg-slate-50 p-4 shadow-lg">
        <div className="flex items-center justify-between p-4">
          <h4 className="text-lg font-semibold text-slate-800">Create Driver</h4>
          <button type="button" className="rounded-full bg-red-500 p-1" onClick={() => setOpenForm((open) => !open)}>
            {openForm ? <RiCloseLine className="text-xl font-bold text-white" /> : <IoIosPersonAdd className="text-xl font-bold text-white" />}
          </button>
        </div>
        {openForm && (
          <form onSubmit={handleSubmit} className="myForm flex flex-col items-start justify-center gap-6 p-4">
            {error && <p role="alert" className="w-full rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <label className="w-full text-sm font-semibold text-slate-700">
              Driver Name
              <input type="text" name="name" required minLength={2} value={formData.name} onChange={handleChange} placeholder="Enter driver name" className="mt-1 w-full rounded-sm bg-white px-4 py-2 text-sm font-normal text-slate-600 shadow-sm outline-purple-600 hover:outline-1" />
            </label>
            <label className="w-full text-sm font-semibold text-slate-700">
              Phone Number
              <input type="tel" name="phone" required minLength={7} value={formData.phone} onChange={handleChange} placeholder="Enter phone number" className="mt-1 w-full rounded-sm bg-white px-4 py-2 text-sm font-normal text-slate-600 shadow-sm outline-purple-600 hover:outline-1" />
            </label>
            <label className="w-full text-sm font-semibold text-slate-700">
              Email
              <input type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="Enter email" className="mt-1 w-full rounded-sm bg-white px-4 py-2 text-sm font-normal text-slate-600 shadow-sm outline-purple-600 hover:outline-1" />
            </label>
            <label className="w-full text-sm font-semibold text-slate-700">
              Vehicle Number
              <input type="text" name="vehicleNo" required minLength={2} value={formData.vehicleNo} onChange={handleChange} placeholder="Enter vehicle number" className="mt-1 w-full rounded-sm bg-white px-4 py-2 text-sm font-normal text-slate-600 shadow-sm outline-purple-600 hover:outline-1" />
            </label>
            <label className="w-full text-sm font-semibold text-slate-700">
              Password
              <input type="password" name="password" required minLength={6} value={formData.password} onChange={handleChange} placeholder="Enter driver password" className="mt-1 w-full rounded-sm bg-white px-4 py-2 text-sm font-normal text-slate-600 shadow-sm outline-purple-600 hover:outline-1" />
            </label>
            <div className="flex w-full items-center justify-center gap-2">
              <label className="w-1/2 text-sm font-semibold text-slate-700" htmlFor="city">City
                <select id="city" name="city" required value={formData.city} onChange={handleChange} className="mt-1 w-full rounded-sm bg-white px-2 py-2 text-sm font-normal text-slate-600 shadow-sm outline-purple-600 hover:outline-1">
                  <option value="">Select City</option>
                  {cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
                </select>
              </label>
              <label className="w-1/2 text-sm font-semibold text-slate-700" htmlFor="township">Township
                <select id="township" name="township" required value={formData.township} onChange={handleChange} disabled={!formData.city} className="mt-1 w-full rounded-sm bg-white px-2 py-2 text-sm font-normal text-slate-600 shadow-sm outline-purple-600 hover:outline-1">
                  <option value="">{formData.city ? "Select Township" : "Select city first"}</option>
                  {townships.map((township) => <option key={township.id} value={township.id}>{township.name}</option>)}
                </select>
              </label>
            </div>
            <div className="mt-2 flex w-full justify-end gap-1.5">
              <button type="button" onClick={backToDashboard} className="rounded-lg bg-white px-8 py-2 text-sm font-semibold text-slate-800 outline outline-red-400 hover:bg-red-500 hover:text-white hover:outline-none">Cancel</button>
              <button type="submit" disabled={submitting} className="rounded-lg px-8 py-2 text-sm font-semibold text-slate-800 outline outline-blue-400 hover:bg-blue-500 hover:text-white hover:outline-none disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Creating..." : "Create"}</button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};

export default CreateDriver;
