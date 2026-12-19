import { getAuthToken, handleAxiosError } from "@/helpers/__helper";
import axios from "axios";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const token = await getAuthToken();

    if (!file) {
      return NextResponse.json(
        { success: false, message: "File is required" },
        { status: 400 }
      );
    }

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Access token is required" },
        { status: 401 }
      );
    }

    const uploadForm = new FormData();
    uploadForm.append("file", file);

    const response = await axios.post(`${process.env.BASE_URL}/upload/media`, uploadForm, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return NextResponse.json(response.data);
  } catch (error) {
    return handleAxiosError(error);
  }
}
