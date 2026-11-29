import type { CartApiItem } from "../types/cart-api.types";
import type { CartCourse } from "../types/cart.types";

/** Maps a cart item from the API to the shape used by the cart UI. */
export function mapCartItemToCourse(item: CartApiItem): CartCourse {
    const { course } = item;

    return {
        id: course.id,
        title: course.title,
        image: course.thumbnail_url,
        rating: course.rating,
        reviews: course.rating_count,
        instructor: course.instructor.name,
        originalPrice:
            course.current_price < course.price ? course.price : undefined,
        price: course.current_price,
    };
}
