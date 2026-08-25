namespace BookStore.API.DTOs;

public record OrderItemRequest(int BookId, int Quantity, decimal Price);
public record CreateOrderRequest(List<OrderItemRequest> Items);

public record OrderItemDto(int BookId, string Title, string Author, string CoverUrl, decimal Price, int Quantity, bool IsAvailable);
public record OrderDto(int Id, int UserId, List<OrderItemDto> Items, decimal Total, string Status, DateTime CreatedAt);
