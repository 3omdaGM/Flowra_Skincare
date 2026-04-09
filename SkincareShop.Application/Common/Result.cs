namespace SkincareShop.Application.Common;

public class Result<T>
{
    public T? Data { get; private set; }
    public bool IsSuccess { get; private set; }
    public string? ErrorMessage { get; private set; }
    public ResultErrorType ErrorType { get; private set; }

    private Result() { }

    public static Result<T> Success(T data) =>
        new() { IsSuccess = true, Data = data };

    public static Result<T> Failure(string message,
        ResultErrorType errorType = ResultErrorType.BadRequest) =>
        new() { IsSuccess = false, ErrorMessage = message, ErrorType = errorType };

    public static Result<T> NotFound(string message = "Resource not found") =>
        Failure(message, ResultErrorType.NotFound);

    public static Result<T> Unauthorized(string message = "Unauthorized") =>
        Failure(message, ResultErrorType.Unauthorized);

    public static Result<T> Conflict(string message) =>
        Failure(message, ResultErrorType.Conflict);
}

public enum ResultErrorType
{
    BadRequest,
    NotFound,
    Unauthorized,
    Forbidden,
    Conflict
}