 import { useEffect, useState } from "react";
 import { IoArrowBackSharp } from "react-icons/io5";
import { RiCloseLine } from "react-icons/ri";
import { IoIosPersonAdd } from "react-icons/io";
import { useNavigate } from "react-router-dom";

const CreateUser = () => {
    const [openForm,setOpenForm] = useState(true);
    const [formData,setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        password: "",
        township: "",
        city: ""
    })
    const navigate = useNavigate();
    const [cities,setCities] = useState([]);
    const [townships, setTownships] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const fetchCities = async() => {
        try{
            const res  = await fetch("/api/locations/cities");
            const result  = await res.json();
            if (!res.ok) throw new Error(result.message || "Could not load cities");
            setCities(result.data ?? []);
        }catch(error){
            console.error("Failed to fetch cities:", error);
        }
    };

    const fetchTownShips = async(cityId)=>{
        if (!cityId) {
            setTownships([]);
            return;
        }

        try{
            const res = await fetch(`/api/locations/cities/${cityId}/townships`);
            const result = await res.json();
            if (!res.ok) throw new Error(result.message || "Could not load townships");
            setTownships(result.data ?? []);
        }catch(error){
            console.error("Failed to fetch townships:", error);
            setTownships([]);
        }
    }

    useEffect(()=>{
        fetchCities();
    },[]);

    useEffect(()=>{
        fetchTownShips(formData.city);
    },[formData.city]);

    const handleChange = (e) => {
        const {name,value} = e.target;

        setFormData((prev) => ({
            ...prev,
            [name] : value,

            ...(name === "city" ? {township: ""} : {})
        }))
    }

    const handleForm = (e) => {
        e.preventDefault();
        setOpenForm(!openForm);
    }

    const backToDashboard = (e) =>{
        e.preventDefault();
        navigate("/admin");
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");
        try {
            const token = sessionStorage.getItem("token");
            const res = await fetch("/api/users", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    name: formData.name,
                    phone: formData.phone,
                    email: formData.email,
                    password: formData.password,
                    townshipId: Number(formData.township),
                }),
            });
            const result = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(result.message || "Failed to create user.");
            }
            navigate("/admin/users");
        } catch (err) {
            setError(err.message || "Unable to reach the server.");
        } finally {
            setSubmitting(false);
        }
    }
    return (
        <section className="relative min-h-screen w-screen bg-gray-200 flex flex-col justify-center">
            <button onClick={backToDashboard} className="fixed top-4 left-4 text-lg font-bold  w-10 h-10 bg-white rounded-full flex items-center justify-center"><IoArrowBackSharp className="text-xl text-red-500 font-bold" /></button>
            <div className="mt-10 bg-slate-50 rounded-lg self-center shadow-lg p-4 w-64 min-w-100 max-w-150 flex flex-col">
                <div className="p-4 flex justify-between items-center">
                    <h4 className="text-slate-800 text-lg font-semibold">Create User</h4>
                    <button className="bg-red-500 rounded-full p-1" onClick={handleForm}>
                        {
                            openForm ? <RiCloseLine className="text-xl font-bold text-white"/> : <IoIosPersonAdd className="text-xl font-bold text-white"/>
                        }
                        
                        
                    </button>
                </div>
                {
                    openForm && (

                    
                
                <form onSubmit={handleSubmit} className="myForm p-4 flex flex-col items-start justify-center gap-6 ">
                    {error && <p role="alert" className="w-full rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                    <div className="w-full">
                        <label className="block mb-1 text-slate-700 text-sm font-semibold" >User Name</label>
                        <input 
                        type="text" 
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter user name"
                        className="w-full bg-white px-4 py-2 rounded-sm shadow-sm text-slate-600 text-sm hover:outline-1 outline-purple-600"
                        />
                    </div>
                    <div className="w-full">
                        <label className="block mb-1 text-slate-700 text-sm font-semibold" >Phone Number</label>
                        <input 
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange} 
                        placeholder="Enter phone number"
                        className="w-full bg-white px-4 py-2 rounded-sm shadow-sm text-slate-600 text-sm hover:outline-1 outline-purple-600"
                        />
                    </div>
                    <div className="w-full">
                        <label  className="block mb-1 text-slate-700 text-sm font-semibold">Email</label>
                        <input 
                        type="email" 
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter email"
                        className="w-full bg-white px-4 py-2 rounded-sm shadow-sm text-slate-600 text-sm hover:outline-1 outline-purple-600"

                        />
                    </div>
                    <div className="w-full">
                        <label className="block mb-1 text-slate-700 text-sm font-semibold">Password</label>
                        <input
                        type="password"
                        name="password"
                        required
                        minLength={8}
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Enter initial password (at least 8 characters)"
                        className="w-full bg-white px-4 py-2 rounded-sm shadow-sm text-slate-600 text-sm hover:outline-1 outline-purple-600"
                        />
                    </div>
                   <div className="w-full flex justify-center items-center gap-2">
                     <div className="w-1/2">
                        <label htmlFor="city"  className="block mb-1 text-slate-700 text-sm font-semibold">City</label>
                        <select 
                        id="city"
                        name="city"
                        required
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="Select City"
                        className="w-full bg-white px-4 py-2 rounded-sm shadow-sm text-slate-600 text-sm hover:outline-1 outline-purple-600"
                        >
                            <option value="">Select City</option>
                            {
                                cities.map((city)=>(
                                    <option key={city.id} value={city.id}>{city.name}</option>
                                ))
                            }
                        </select>
                    </div>
                     <div className="w-1/2">
                        <label htmlFor="township"  className="block mb-1 text-slate-700 text-sm font-semibold">TownShip</label>
                        <select 
                        id="township" 
                        name="township"
                        required
                        value={formData.township}
                        onChange={handleChange}
                        disabled={!formData.city}
                        placeholder="Select City"
                        className="w-full bg-white px-4 py-2 rounded-sm shadow-sm text-slate-600 text-sm hover:outline-1 outline-purple-600"

                        >
                            <option value="">{ !formData.city ? "Select city first" : "Select Township"}</option>
                            {townships.map((township)=>(
                                <option key={township.id} value={township.id}>{township.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
                    {/* cancel && create */}
                    <div className="w-full flex justify-end items-center gap-1.5 mt-2">
                        <button type="button" onClick={backToDashboard} className="px-8 py-2 rounded-lg text-sm font-semibold text-slate-800 outline outline-red-400 bg-white
                        hover:outline-none hover:bg-red-500 hover:text-white">Cancel</button>
                        <button type="submit" disabled={submitting} className="px-8 py-2 rounded-lg text-sm font-semibold text-slate-800 outline outline-blue-400 hover:outline-none hover:bg-blue-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Creating..." : "Create"}</button>
                    </div>
                    
                </form>

                    )
            }
            </div>

        </section>
    )
}

export default CreateUser;
